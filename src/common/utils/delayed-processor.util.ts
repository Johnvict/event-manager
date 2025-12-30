import { Logger } from '@nestjs/common';
import { GenericObjectType } from '../interfaces/global.type';

interface ProcessItem<T> {
  id: string;
  data: T;
  isLast?: boolean;
}

interface ProcessConfig<T> {
  processFn: (item: ProcessItem<T>) => Promise<GenericObjectType | unknown>;
  delayMs: number;
  onSuccess?: (item: ProcessItem<T>, response: GenericObjectType) => void;
  onFailure?: (item: ProcessItem<T>, error: Error) => Promise<void> | void;
  logger?: Logger;
}

export class DelayedProcessor {
  private logger: Logger;

  constructor(logger?: Logger) {
    this.logger = logger ?? new Logger(DelayedProcessor.name);
  }

  // This function will iterate over the dataList and process each item
  // with a delay of 1 second between each request to avoid hitting the API rate limit.
  // It will also handle the response and log the activity.
  async process<T>(
    items: ProcessItem<T>[],
    config: ProcessConfig<T>,
  ): Promise<void> {
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      await new Promise((resolve) => setTimeout(resolve, config.delayMs));
      try {
        const response = (await config.processFn(item)) as T;

        if (config.onSuccess) {
          await config.onSuccess(item, response);
        }

        this.logger.log(`Processed item: ${item.id}`);
      } catch (error) {
        if (config.onFailure) {
          await config.onFailure(item, error);
        }

        this.logger.error(`Error processing item: ${item.id}`, error);
      }
    }
  }
}
