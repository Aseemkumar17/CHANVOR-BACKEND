import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { isObjectIdOrHexString } from 'mongoose';
import { DbService } from '../db/db.service.js';
import type { CreateCategoryDto } from './dto/create-category.dto.js';
import type { UpdateCategoryDto } from './dto/update-category.dto.js';
import type { Category } from './schema/category.schema.js';

@Injectable()
export class CategoryService {
  constructor(private readonly db: DbService) {}

  async create(input: CreateCategoryDto) {
    const category = await this.db.categoryModel.create(input);
    return this.toResponse(category);
  }

  async findAll() {
    const categories = await this.db.categoryModel
      .find()
      .sort({ _id: -1 })
      .lean()
      .exec();
    return categories.map((category) => this.toResponse(category));
  }

  async findOne(id: string) {
    this.validateId(id);
    const category = await this.db.categoryModel.findById(id).lean().exec();
    if (!category) throw new NotFoundException('Category not found.');
    return this.toResponse(category);
  }

  async update(id: string, input: UpdateCategoryDto) {
    this.validateId(id);
    if (input.title === undefined && input.image === undefined) {
      throw new BadRequestException('Send title or image.');
    }

    const category = await this.db.categoryModel
      .findByIdAndUpdate(
        id,
        { $set: { ...input, updated_at: new Date().toISOString() } },
        { returnDocument: 'after', runValidators: true },
      )
      .lean()
      .exec();
    if (!category) throw new NotFoundException('Category not found.');
    return this.toResponse(category);
  }

  async remove(id: string) {
    this.validateId(id);
    const result = await this.db.categoryModel.deleteOne({ _id: id }).exec();
    if (!result.deletedCount)
      throw new NotFoundException('Category not found.');
  }

  private validateId(id: string) {
    if (!isObjectIdOrHexString(id)) {
      throw new BadRequestException('Invalid category ID.');
    }
  }

  private toResponse(category: Category) {
    const { _id, title, image, is_active, created_at, updated_at } = category;
    return {
      _id: String(_id),
      title,
      image,
      is_active,
      created_at,
      updated_at: updated_at ?? null,
    };
  }
}
