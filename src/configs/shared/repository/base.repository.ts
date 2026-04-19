import {
  DeepPartial,
  FindManyOptions,
  FindOneOptions,
  FindOptionsWhere,
  Repository,
} from 'typeorm';
import { BaseModel } from '../model/base.model'
import { NotFoundRequestError } from '../../../core/error';

export abstract class BaseRepository<T extends BaseModel>{
  protected constructor(protected readonly repo: Repository<T>) {}

  async createAndSave(data: DeepPartial<T>): Promise<T> {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

  async findById(
    id: string | number,
    options?: Omit<FindOneOptions<T>, 'where'>,
  ): Promise<T | null> {
    return this.repo.findOne({
      where: { id } as FindOptionsWhere<T>,
      ...options
    });
  }

  async findByIdOrFail(id: string): Promise<T | null> {
    const entity = await this.findById(id);
    return entity;
  }

  async findOne(
    where: FindOptionsWhere<T>,
    options?: Omit<FindOneOptions<T>, 'where'>,
  ): Promise<T | null> {
    return this.repo.findOne({ where, ...options });
  }

  async findMany(options?: FindManyOptions<T>): Promise<T[]> {
    return this.repo.find(options);
  }

  async findManyWithPagination(
    page: number = 1,
    limit: number = 10,
    options?: FindManyOptions<T>,
  ): Promise<{ listItems: T[], pagination: { page: number, limit: number, totalItems: number, totalPage: number } }> {
    const skip = (page - 1) * limit;
    const take = limit;
    
    const [listItems, totalItems] = await this.repo.findAndCount({
      ...options,
      skip,
      take,
    });
    
    const totalPage = Math.ceil(totalItems / limit);

    return {
      listItems,
      pagination: {
        page,
        limit,
        totalItems,
        totalPage,
      },
    };
  }

  async updateById(id: string, data: DeepPartial<T>): Promise<T | null> {
    const entity = await this.findByIdOrFail(id);
    if(!entity) return null;
    Object.assign(entity, data);
    return this.repo.save(entity);
  }

  async softDeleteById(id: string): Promise<void> {
    const result = await this.repo.softDelete(id);
    if (!result.affected) throw new NotFoundRequestError('Resource not found');
  }

  async restoreById(id: string): Promise<void> {
    const result = await this.repo.restore(id);
    if (!result.affected) throw new NotFoundRequestError('Resource not found');
  }

  async exists(where: FindOptionsWhere<T>): Promise<boolean> {
    return this.repo.exist({ where });
  }

  getRepo(){
    return this.repo;
  }
}