import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class EventEmitter {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  emit<T>(event: string, ...args: T[]): void {
    this.eventEmitter.emit(event, ...args);
  }

  // emitActivity(
  //   event: string | string[],
  //   action: string,
  //   metadata: Record<string, unknown>,
  // ): void {
  //   if (Array.isArray(event)) {
  //     event.forEach((e) => this.emit<ActivityLog>(e, { action, metadata }));
  //     return;
  //   }
  //   this.emit<ActivityLog>(event, {
  //     action,
  //     metadata,
  //   });
  // }
}
