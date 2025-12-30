import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { CacheTTL } from '../enums/constants.enum';
import { GenericObjectType } from '../interfaces/global.type';

@Injectable()
export class CachingService {
  client: Redis;

  constructor(readonly configService: ConfigService) {
    const options = {
      host: this.configService.getOrThrow<string>('REDIS_HOST'),
      port: this.configService.getOrThrow<number>('REDIS_PORT'),
      password: this.configService.get<string>('REDIS_PASSWORD') || undefined,
      username: this.configService.get<string>('REDIS_USERNAME') || undefined,
    };

    this.client = new Redis(`${options.host}:${options.port}`);
  }
  private parse<T>(data?: string): T | null {
    if (data === null || data === undefined) return null;
    try {
      return JSON.parse(data) as T;
    } catch (_e) {
      return data as T;
    }
  }

  async set(
    key: string,
    value: GenericObjectType,
    ttl = CacheTTL.DEFAULT,
    tags?: string[],
  ): Promise<void> {
    await this.client.set(key, JSON.stringify(value), 'EX', ttl);

    if (tags?.length) {
      // Adding the key to each tag set
      const pipeline = this.client.multi();
      for (const tag of tags) {
        pipeline.sadd(`tag:${tag}`, key);
      }

      pipeline.sadd(`keyTags:${key}`, ...tags);
      pipeline.expire(`keyTags:${key}`, ttl);

      await pipeline.exec();
    }
  }
  async get<T>(key: string): Promise<T | null> {
    return this.parse<T>(await this.client.get(key));
  }

  async getMembers<T>(key: string): Promise<T[]> {
    return this.client.smembers(key) as Promise<T[]>;
  }

  async flush(_withConfig = false): Promise<void> {
    const keys = await this.client.keys('*');
    const pipeline = this.client.pipeline();
    // const appValues = Object.values(CACHE_KEYS.APP_VALUES);
    // const toBeCleared: string[] = keys.filter(
    //   (key: string) => withConfig || !appValues.includes(key),
    // );
    // toBeCleared.forEach((key: string) => {
    //   pipeline.unlink(key);
    // });

    keys.forEach((key: string) => {
      pipeline.unlink(key);
    });

    await pipeline.exec();
  }

  async deleteByTag(tag: string): Promise<string[]> {
    const tagKey = tag.startsWith('tag:') ? tag : `tag:${tag}`;
    const keysInTag = await this.client.smembers(tagKey);

    if (keysInTag.length) {
      const pipeline = this.client.multi();

      // Delete each cached key and clean up reverse mappings
      for (const key of keysInTag) {
        pipeline.del(key);

        // delete reverse mapping
        pipeline.del(`keyTags:${key}`);

        const relatedTags = await this.client.smembers(`keyTags:${key}`);
        for (const relatedTag of relatedTags) {
          pipeline.srem(`tag:${relatedTag}`, key); // remove key from all related tag sets
        }
      }

      pipeline.del(tagKey);

      await pipeline.exec();
    }

    return keysInTag;
  }

  async keysInTag(tag: string): Promise<string[]> {
    const tagKey = `tag:${tag}`;
    return this.client.smembers(tagKey);
  }

  async keysInPattern(pattern: string): Promise<string[]> {
    let cursor = '0';
    const keysInPattern: string[] = [];
    do {
      const [nextCursor, keys] = await this.client.scan(
        cursor,
        'MATCH',
        pattern,
        'COUNT',
        100,
      );
      cursor = nextCursor;
      if (keys.length) {
        keys.forEach((key: string) => {
          keysInPattern.push(key);
        });
      }
    } while (cursor !== '0');
    return keysInPattern;
  }

  async keys(): Promise<string[]> {
    return (await this.client.keys('*')) || [];
  }

  async delete(key: string) {
    const pipeline = this.client.multi();
    await pipeline.del(key);

    const tags = await this.client.smembers(`keyTags:${key}`);

    // Remove this key from all tags it's been added to
    await tags.forEach(async (tag: string) => pipeline.srem(`tag:${tag}`, key));

    await pipeline.del(`keyTags:${key}`);
    pipeline.exec();
  }

  async deleteByPattern(pattern: string): Promise<string[]> {
    let cursor = '0';
    const deletedKeys: string[] = [];
    do {
      const [nextCursor, keys] = await this.client.scan(
        cursor,
        'MATCH',
        pattern,
        'COUNT',
        100,
      );
      cursor = nextCursor;
      if (keys.length) {
        keys.forEach(async (key: string) => {
          if (key.startsWith('tag:')) {
            // delete all keys in this tag
            this.deleteByTag(key);
          }
          deletedKeys.push(key);
        });
        await this.client.del(...keys);
      }
    } while (cursor !== '0');
    return deletedKeys;
  }

  private getTtlAtEndOfDay(): number {
    const now = new Date();
    const endOfDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      23,
      59,
      0,
      0, // 11:59:00 PM
    );

    const millisecondAt1159 = endOfDay.getTime();
    return Math.floor((millisecondAt1159 - now.getTime()) / 1000);
  }

  async setForToday(key: string, value: GenericObjectType) {
    await this.client.set(
      key,
      JSON.stringify(value),
      'EX',
      this.getTtlAtEndOfDay(),
    );
  }

  async del(key: string) {
    await this.client.del(key);
  }

  async sadd(key: string, member: GenericObjectType, ttl = CacheTTL.DEFAULT) {
    const _result = await this.client.sadd(
      key,
      JSON.stringify(member),
      'EX',
      ttl,
    );
  }

  async rpush(key: string, member: GenericObjectType, ttl = CacheTTL.DEFAULT) {
    await this.client.rpush(key, JSON.stringify(member));
    this.client.expire(key, ttl);
  }

  async lrange<T>(key: string) {
    const result = await this.client.lrange(key, 0, -1);
    return result.map(this.parse<T>);
    // return this.parse<T>(await this.client.get(key));
  }

  async srem(key: string, member: string) {
    await this.client.srem(key, member);
  }

  async sismember(key: string, member: string): Promise<boolean> {
    return (await this.client.sismember(key, member)) === 1;
  }

  async publish(channel: string, data: GenericObjectType) {
    await this.client.publish(channel, JSON.stringify(data));
  }

  subscribe(channel: string, callback: (message: string) => void) {
    const subscriber = this.client.duplicate();
    subscriber.subscribe(channel);
    subscriber.on('message', (ch, message) => {
      if (ch === channel) callback(message);
    });
  }

  async increment(
    key: string,
    ttl = CacheTTL.DEFAULT,
    countInterval = 1,
  ): Promise<number> {
    const value = await this.client.incrby(key, countInterval);
    if (value === 1) {
      this.client.expire(key, ttl);
    }
    return value;
  }

  async getMany<T = string>(...keys: string[]): Promise<(T | null)[]> {
    const values = await this.client.mget(...keys);
    return values.map((v) => this.parse<T>(v));
  }
}
