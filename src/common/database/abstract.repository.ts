import { Logger } from '@nestjs/common';
import { FilterQuery, Model, Types, UpdateQuery } from 'mongoose';
import { AbstractDocument } from './abstract.schema';
import { OmittedModelFields } from '../interfaces/global.type';
import { KnownError } from '../errors/known-error';
import { Helpers } from 'src/common/utils/Helpers.util';
import { PaginateInput } from '../entities/pagination.input';
import { GENERIC_SEARCH_FIELDS } from '../constants/constants';
import { LinkStatusEnum } from '../enums/link-status.enum';

export type OrderBy = 1 | -1;
export type KeyOf<T> = keyof T | (string & {}) | (string & {});
export abstract class AbstractRepository<TDocument extends AbstractDocument> {
  protected abstract readonly logger: Logger;
  public ASC: OrderBy = 1;
  public DESC: OrderBy = -1;

  constructor(private readonly model: Model<TDocument>) {}

  get modelName() {
    return this.model.modelName;
  }

  convertToObjectId(
    obj:
      | UpdateQuery<TDocument>
      | FilterQuery<TDocument>
      | Omit<TDocument, OmittedModelFields>,
  ) {
    if (!obj) {
      return;
    }

    if (obj instanceof Types.ObjectId) {
      return obj;
    }

    for (const key in obj) {
      if (Array.isArray(obj[key])) {
        obj[key] = obj[key].map((item) => {
          if (item instanceof Types.ObjectId) {
            return item;
          }

          if (typeof item === 'string' && Types.ObjectId.isValid(item)) {
            return new Types.ObjectId(item);
          }

          if (typeof item === 'object') {
            this.convertToObjectId(item);
          }
          return item;
        });
        continue;
      }
      if (typeof obj[key] === 'object') {
        this.convertToObjectId(obj[key]);
        continue;
      }
      if (
        Types.ObjectId.isValid(obj[key]) &&
        (key.toLocaleLowerCase().endsWith('id') ||
          key.toLocaleLowerCase().endsWith('ids'))
      ) {
        obj[key] = new Types.ObjectId(obj[key]);
      }
    }
  }

  populate(fields: (keyof TDocument | (string & {}))[] = []) {
    const keys: Record<string, number> = {};
    return fields.reduce(
      (acc: { path: string; populate: string[] }[], field, index) => {
        const [first, second] = (field as string).split('.');
        if (keys[first] >= 0) {
          acc[keys[first]].populate.push(second);
        } else {
          acc.push({
            path: first,
            populate: second ? [second] : [],
          });
          keys[first] = index;
        }
        return acc;
      },
      [],
    );
  }

  async create(
    document: Omit<TDocument, OmittedModelFields>,
    populate: (keyof TDocument | (string & {}))[] = [],
  ): Promise<TDocument | null> {
    try {
      this.convertToObjectId(document);
      const createdDocument = new this.model({
        ...document,
        _id: new Types.ObjectId(),
      });

      return (
        await (await createdDocument.save()).populate(this.populate(populate))
      ).toJSON() as unknown as TDocument;
    } catch (error) {
      this.logger.error('DB Error', error);
      KnownError.dbError(Helpers.objectToString(error.keyValue), error.code);
      return null;
    }
  }

  async findOne(
    filterQuery: FilterQuery<TDocument>,
    populate: (keyof TDocument | (string & {}))[] = [],
  ): Promise<TDocument | null> {
    this.convertToObjectId(filterQuery);
    const document = await this.model
      .findOne(filterQuery)
      .populate(this.populate(populate))
      .lean<TDocument>({ virtuals: true });

    if (!document) {
      this.logger.warn('Document not found', filterQuery);
      return null;
    }

    return document;
  }

  async findOrCreate(
    filterQuery: FilterQuery<TDocument>,
    document: Omit<TDocument, OmittedModelFields>,
    populate: (keyof TDocument | (string & {}))[] = [],
  ): Promise<TDocument> {
    try {
      this.convertToObjectId(filterQuery);
      this.convertToObjectId(document);
      const result = await this.model
        .findOne(filterQuery)
        .populate(this.populate(populate))
        .lean<TDocument>({ virtuals: true });

      return result || this.create(document);
    } catch (error) {
      this.logger.error('DB Error', error);
      KnownError.dbError(Helpers.objectToString(error.keyValue), error.code);
    }
  }

  async update(
    filterQuery: FilterQuery<TDocument>,
    update: UpdateQuery<TDocument>,
    orCreate = false,
    populate: (keyof TDocument | (string & {}))[] = [],
    nullDisallowed = true,
  ): Promise<TDocument | null> {
    this.convertToObjectId(filterQuery);
    this.convertToObjectId(update);
    this.removeNullValues(update, nullDisallowed);
    const populateField = this.populate(populate);
    try {
      const document = await this.model
        .findOneAndUpdate(
          filterQuery,
          { $set: update },
          { new: true, upsert: orCreate === true ? true : undefined },
        )
        .populate(populateField)
        .lean<TDocument>({ virtuals: true });

      if (!document) {
        this.logger.warn('Document not found', filterQuery);
      }

      return document;
    } catch (error) {
      this.logger.error('DB Error', error);
      KnownError.dbError(Helpers.objectToString(error.keyValue), error.code);
    }

    return null;
  }
  removeNullValues(update: UpdateQuery<TDocument>, nullDisallowed: boolean) {
    if (!nullDisallowed) return;

    for (const key in update) {
      if (update[key] === null) {
        delete update[key];
      }
    }
  }

  async select<T>(
    filterQuery: FilterQuery<TDocument> = {},
    fields: (keyof TDocument | (string & {}))[],
  ): Promise<T[]> {
    this.convertToObjectId(filterQuery);
    return this.model
      .find(filterQuery)
      .select([])
      .select(fields.reduce((acc, field) => ({ ...acc, [field]: 1 }), {}))
      .lean<TDocument[]>({ virtuals: true }) as unknown as T[];
  }

  async find(
    filterQuery: FilterQuery<TDocument> = {},
    populate: KeyOf<TDocument>[] = [],
    {
      sortField,
      sortOrder,
    }: { sortField?: keyof TDocument; sortOrder: OrderBy } = {
      sortField: 'createdAt' as keyof TDocument,
      sortOrder: this.DESC,
    },
  ): Promise<TDocument[]> {
    this.convertToObjectId(filterQuery);
    const populateField = this.populate(populate);
    return this.model
      .find(filterQuery)
      .sort({ [sortField as string]: sortOrder })
      .populate(populateField)
      .lean<TDocument[]>({ virtuals: true });
  }

  async count(filterQuery?: FilterQuery<TDocument>): Promise<number> {
    return this.model.countDocuments(filterQuery);
  }

  applySearchFilter(search: string, filterQuery: FilterQuery<TDocument>) {
    const searchTerm = search.trim().replace(/\s+/g, '|');
    if (!searchTerm) return;
    const filter = GENERIC_SEARCH_FIELDS.map((fieldName) => {
      return { [fieldName]: { $regex: searchTerm, $options: 'i' } };
    });

    Object.assign(filterQuery, { $or: filter });
  }
  async paginate<T>(
    { page, limit, search }: PaginateInput,
    filterQuery: FilterQuery<TDocument> = {},
    sortObject?: { sortField?: keyof TDocument; sortOrder?: OrderBy },
    populate: KeyOf<TDocument>[] = [],
  ): Promise<T> {
    this.convertToObjectId(filterQuery);
    this.applySearchFilter(search, filterQuery);

    const sortField = sortObject?.sortField || ('createdAt' as keyof TDocument);
    const sortOrder = sortObject?.sortOrder || this.DESC;
    const populateField = this.populate(populate);

    const skip = (page - 1) * limit;
    return {
      items: await this.model
        .find(filterQuery, null, {
          skip,
          sort: { [sortField]: sortOrder },
          limit,
        })
        .populate(populateField)
        .lean<TDocument[]>({ virtuals: true }),
      limit,
      page,
    } as T;
  }

  async random<T>(
    count: number,
    filterQuery?: FilterQuery<TDocument>,
    selectFields: (keyof TDocument)[] = [],
  ): Promise<T> {
    const pipeline: any[] = [
      { $match: filterQuery || {} },
      { $sample: { size: count } },
    ];

    if (selectFields.length > 0) {
      const projectStage = selectFields.reduce(
        (acc: Record<string, number>, field) => {
          acc[field as string] = 1;
          return acc;
        },
        {},
      );
      pipeline.push({ $project: projectStage });
    }

    const result = await this.model.aggregate(pipeline).exec();

    return (count === 1 ? result?.[0] : result) as T;
  }

  async findOneAndDelete(
    filterQuery: FilterQuery<TDocument>,
  ): Promise<TDocument | null> {
    this.convertToObjectId(filterQuery);
    return this.model
      .findOneAndDelete(filterQuery)
      .lean<TDocument>({ virtuals: true });
  }

  async deleteInFuture(
    filterQuery: FilterQuery<TDocument>,
  ): Promise<TDocument | null> {
    return this.update(filterQuery, { deletedAt: Date.now() });
  }

  async deleteManyInFuture(
    filterQuery: FilterQuery<TDocument>,
  ): Promise<TDocument[]> {
    this.convertToObjectId(filterQuery);
    return this.model
      .updateMany(filterQuery, { deletedAt: Date.now() })
      .lean<TDocument[]>({ virtuals: true });
  }

  async deleteMany(filterQuery: FilterQuery<TDocument>): Promise<TDocument[]> {
    this.convertToObjectId(filterQuery);
    return this.model
      .deleteMany(filterQuery)
      .lean<TDocument[]>({ virtuals: true });
  }

  async insertMany(
    filterQuery: FilterQuery<TDocument[]>,
  ): Promise<TDocument[]> {
    this.convertToObjectId(filterQuery);
    return this.model.insertMany(filterQuery);
  }

  async updateMany(filterQuery: FilterQuery<TDocument[]>) {
    this.convertToObjectId(filterQuery);
    this.model.bulkWrite(filterQuery);
  }

  async updateWithConclusion(
    filterQuery: FilterQuery<TDocument>,
    concludingField: KeyOf<TDocument>,
    decidingField: KeyOf<TDocument>,
    count: number,
    operator: '$add' | '$subtract',
  ): Promise<TDocument> {
    this.convertToObjectId(filterQuery);
    return this.model
      .findOneAndUpdate({ _id: filterQuery._id }, [
        {
          $set: {
            [concludingField]: { [operator]: [`$${String(concludingField)}`, count] },
            status: {
              $cond: [
                {
                  $gte: [
                    { [operator]: [`$${String(concludingField)}`, 1] },
                    `$${String(decidingField)}`,
                  ],
                },
                LinkStatusEnum.USED,
                LinkStatusEnum.IN_PROGRESS,
              ],
            },
          },
        },
      ])
      .lean<TDocument>({ virtuals: true });
  }
}
