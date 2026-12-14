import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { Types } from 'mongoose';
import type { DbService } from '../db/db.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { ProductService } from './product.service.js';

const productId = '507f1f77bcf86cd799439011';

const pipe = new ValidationPipe({ transform: true, whitelist: true });
const validateCreate = (body: unknown) =>
  pipe.transform(body, { type: 'body', metatype: CreateProductDto });
const validateUpdate = (body: unknown) =>
  pipe.transform(body, { type: 'body', metatype: UpdateProductDto });

describe('Product API rules', () => {
  it('accepts category IDs on create and update and rejects malformed IDs', async () => {
    const category_id = new Types.ObjectId().toHexString();
    expect(
      await validateCreate({ title: 'Ring', price: 1, category_id }),
    ).toMatchObject({
      category_id,
    });
    expect(await validateUpdate({ category_id })).toEqual({ category_id });
    await expect(validateUpdate({ category_id: 'invalid' })).rejects.toThrow(
      BadRequestException,
    );
  });

  it('combines category and active filters and returns the category ID as a string', async () => {
    const categoryId = new Types.ObjectId();
    const find = vi.fn().mockReturnValue({
      sort: () => ({
        lean: () => ({
          exec: async () => [
            { _id: productId, category_id: categoryId },
            { _id: productId },
          ],
        }),
      }),
    });
    const service = new ProductService({
      userModel: { find },
    } as unknown as DbService);

    const products = await service.findAll(false, categoryId.toHexString());
    expect(find).toHaveBeenCalledWith(
      { category_id: categoryId.toHexString(), is_active: false },
      expect.any(Object),
    );
    expect(products.map((product) => product.category_id)).toEqual([
      categoryId.toHexString(),
      null,
    ]);
    await expect(service.findAll(undefined, '')).rejects.toThrow(
      BadRequestException,
    );
    expect(find).toHaveBeenCalledTimes(1);
  });

  it('accepts product attributes and trims highlights on create and update', async () => {
    const attributes = {
      product_color: 'Navy Blue',
      product_style: 'Premium Minimal Streetwear',
      product_fit: 'Oversized',
      product_brand: 'CHANVOR',
      product_highlights: [' Premium Minimal Design '],
    };
    const expected = {
      ...attributes,
      product_highlights: ['Premium Minimal Design'],
    };
    expect(
      await validateCreate({ title: 'Hoodie', price: 100, ...attributes }),
    ).toMatchObject(expected);
    expect(await validateUpdate(attributes)).toEqual(expected);
    await expect(validateUpdate({ product_highlights: [' '] })).rejects.toThrow(
      BadRequestException,
    );
  });

  it('accepts numeric zero and omits server-managed fields', async () => {
    expect(
      await validateCreate({ title: ' Ring ', price: 0, is_active: false }),
    ).toEqual({ title: 'Ring', price: 0 });
  });

  it('rejects invalid prices and an empty update', async () => {
    await expect(
      validateCreate({ title: 'Ring', price: '-1' }),
    ).rejects.toThrow(BadRequestException);
    const update = await validateUpdate({ is_active: false });
    const service = new ProductService({} as DbService);
    expect(() => service.update(productId, update)).toThrow(
      BadRequestException,
    );
  });

  it('rejects an invalid product ID before querying the database', async () => {
    const service = new ProductService({} as DbService);
    await expect(service.findOne('invalid')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('returns existing single-image strings and normalizes them for the API', async () => {
    const model = {
      findById: vi.fn().mockReturnValue({
        lean: () => ({
          exec: async () => ({
            _id: productId,
            product_image: 'https://example.test/ring.png',
          }),
        }),
      }),
    };
    const service = new ProductService({
      userModel: model,
    } as unknown as DbService);
    expect((await service.findOne(productId)).product_image).toEqual([
      'https://example.test/ring.png',
    ]);
  });

  it('accepts an array of image paths on create and update', async () => {
    const product_image = ['/uploads/ring.png'];
    expect(
      await validateCreate({ title: 'Ring', price: 1, product_image }),
    ).toMatchObject({ product_image });
    expect(await validateUpdate({ product_image: [] })).toEqual({
      product_image: [],
    });
    await expect(
      validateUpdate({ product_image: '/uploads/ring.png' }),
    ).rejects.toThrow(BadRequestException);
    await expect(validateUpdate({ title: null })).rejects.toThrow(
      BadRequestException,
    );
    await expect(validateUpdate({ product_image: [42] })).rejects.toThrow(
      BadRequestException,
    );
  });
});
