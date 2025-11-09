import type {
  DeleteResult,
  FilterQuery,
  Model,
  Types,
  UpdateQuery,
  UpdateWriteOpResult,
} from "mongoose";
import type {
  IFindOneAndUpdate,
  IFindOneOptions,
  IFindOptions,
} from "../globalTypes/globalTypes.js";

class DatabaseService<T> {
  constructor(private model: Model<T>) {}

  async create(data: Partial<T>): Promise<T> {
    return await this.model.create(data);
  }

  async find({ filter, select, sort, populate }: IFindOptions<T>) {
    let query = this.model.find(filter || {});

    if (select) query.select(select.replaceAll(",", " "));
    if (sort) query.sort(sort.replaceAll(",", " "));
    if (populate) query.populate(populate);

    return await query.exec();
  }

  async findOne({
    filter,
    select = "",
    populate = [],
  }: IFindOneOptions<T>): Promise<T | null> {
    return await this.model.findOne(filter).select(select).populate(populate);
  }

  async findById(id: Types.ObjectId): Promise<T | null> {
    return await this.model.findById(id);
  }

  async findOneAndUpdate({
    filter = {},
    update = {},
    select = "",
    populate = [],
  }: IFindOneAndUpdate<T>): Promise<T | null> {
    return await this.model.findOneAndUpdate(filter, update, {
      new: true,
      select,
      populate,
    });
  }

  async updateOne({
    filter,
    data,
  }: {
    filter: FilterQuery<T>;
    data: UpdateQuery<T>;
  }): Promise<UpdateWriteOpResult> {
    return await this.model.updateOne(filter, data);
  }

  async deleteOne(filter: FilterQuery<T>): Promise<DeleteResult> {
    return await this.model.deleteOne(filter);
  }

  async deleteMany(filter: FilterQuery<T>): Promise<DeleteResult> {
    return await this.model.deleteMany(filter);
  }

  async aggregate(pipeline: any[], single = false): Promise<any | any[]> {
    const result = await this.model.aggregate(pipeline);
    return single ? result[0] || null : result;
  }
}

export default DatabaseService;
