import { Injectable, Scope } from '@nestjs/common';
import DataLoader from 'dataloader';

@Injectable({ scope: Scope.REQUEST })
export class DataLoaderFactory {
  private loaders: Map<string, DataLoader<unknown, unknown>> = new Map();

  createLoader<T, K>(
    key: string,
    batchLoadFn: (keys: readonly T[]) => Promise<K[]>,
    options?: DataLoader.Options<T, K>,
  ): DataLoader<T, K> {
    if (!this.loaders.has(key)) {
      this.loaders.set(key, new DataLoader<T, K>(batchLoadFn, options));
    }
    return this.loaders.get(key) as DataLoader<T, K>;
  }

  // getSubscriptionLoader() {
  //   return this.createLoader<Types.ObjectId, Subscription>(
  //     'subscriptionsByUserId',
  //     async (ids: Types.ObjectId[]) => {
  //       const { data: subscriptions } = await lastValueFrom<
  //         ServiceResponse<Subscription[]>
  //       >(
  //         this.billingClient
  //           .send(MESSAGE_PATTERN.GET_USERS_SUBSCRIPTIONS, { userIds: ids })
  //           .pipe(),
  //       );

  //       if (!subscriptions || subscriptions.length === 0)
  //         return Array(ids.length).fill(null);
  //       return ids.map(
  //         (id) =>
  //           subscriptions.find(
  //             (item) => item.userId.toString() === id.toString(),
  //           ) || null,
  //       );
  //     },
  //     { cache: true },
  //   );
  // }

  // getTagsLoader() {
  //   return this.createLoader<Types.ObjectId, Guest>(
  //     'tagsByGuestId',
  //     async (ids: Types.ObjectId[]) => {
  //       const data = this.
  //       if (!users || users.length === 0) return Array(ids.length).fill(null);
  //       return ids.map(
  //         (id) =>
  //           users.find((user) => user._id.toString() === id.toString()) || null,
  //       );
  //     },
  //     { cache: true },
  //   );
  // }
}
