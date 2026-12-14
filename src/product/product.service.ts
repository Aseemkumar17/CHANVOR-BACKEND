import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { isObjectIdOrHexString } from 'mongoose';
import { DbService } from '../db/db.service.js';
import type { CreateProductDto } from './dto/create-product.dto.js';
import type { UpdateProductDto } from './dto/update-product.dto.js';
import type { Product } from './schema/product.schema.js';

@Injectable()
export class ProductService {
  constructor(private readonly db: DbService) {}

  async create(input: CreateProductDto) {
    if (input.category_id !== undefined)
      await this.requireCategory(input.category_id);
    const product = await this.db.userModel.create(input);
    return this.toResponse(product);
  }

  async findAll(isActive?: boolean, categoryId?: string) {
    const filter: { is_active?: boolean; category_id?: string } = {};
    if (isActive !== undefined) filter.is_active = isActive;
    if (categoryId !== undefined) {
      this.validateCategoryId(categoryId);
      filter.category_id = categoryId;
    }
    const products = await this.db.userModel
      .find(filter, { uploaded_images: 0, uploaded_image_ids: 0 })
      .sort({ _id: -1 })
      .lean()
      .exec();
    return products.map((product) => this.toResponse(product));
  }

  async findOne(id: string) {
    this.validateId(id);
    const product = await this.db.userModel
      .findById(id, { uploaded_images: 0, uploaded_image_ids: 0 })
      .lean()
      .exec();
    if (!product) throw new NotFoundException('Product not found.');
    return this.toResponse(product);
  }

  update(id: string, input: UpdateProductDto) {
    if (!Object.keys(input).length) {
      throw new BadRequestException(
        'Send at least one editable product field.',
      );
    }
    return this.patch(id, input);
  }

  setActive(id: string, isActive: boolean) {
    return this.patch(id, { is_active: isActive });
  }

  async remove(id: string) {
    this.validateId(id);
    const result = await this.db.userModel.deleteOne({ _id: id });
    if (!result.deletedCount) throw new NotFoundException('Product not found.');
  }

  private async patch(
    id: string,
    update: UpdateProductDto & { is_active?: boolean },
  ) {
    this.validateId(id);
    if (update.category_id !== undefined)
      await this.requireCategory(update.category_id);
    const product = await this.db.userModel
      .findByIdAndUpdate(
        id,
        { $set: { ...update, updated_at: new Date().toISOString() } },
        {
          returnDocument: 'after',
          runValidators: true,
          projection: { uploaded_images: 0, uploaded_image_ids: 0 },
        },
      )
      .lean()
      .exec();
    if (!product) throw new NotFoundException('Product not found.');
    return this.toResponse(product);
  }

  private validateId(id: string) {
    if (!isObjectIdOrHexString(id))
      throw new BadRequestException('Invalid product ID.');
  }

  private validateCategoryId(id: string) {
    if (!isObjectIdOrHexString(id))
      throw new BadRequestException('Invalid category ID.');
  }

  private async requireCategory(id: string) {
    this.validateCategoryId(id);
    const category = await this.db.categoryModel.exists({ _id: id }).exec();
    if (!category) throw new NotFoundException('Category not found.');
  }

  private toResponse(product: Product) {
    const {
      _id,
      title,
      description,
      price,
      category_id,
      product_image,
      product_code,
      product_video,
      product_color,
      product_type,
      product_highlights,
      product_style,
      product_fit,
      product_brand,
      is_active,
      created_at,
      updated_at,
    } = product;
    const existingImages = Array.isArray(product_image)
      ? product_image
      : product_image
        ? [product_image]
        : [];
    return {
      _id: String(_id),
      title,
      description,
      price,
      category_id: category_id?.toString() ?? null,
      product_image: existingImages,
      product_code,
      product_video,
      product_color,
      product_type,
      product_highlights: product_highlights ?? [],
      product_style: product_style ?? null,
      product_fit: product_fit ?? null,
      product_brand: product_brand ?? null,
      is_active,
      created_at,
      updated_at,
    };
  }
}
