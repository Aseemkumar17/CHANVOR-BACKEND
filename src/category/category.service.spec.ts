import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import type { DbService } from '../db/db.service.js';
import { CategoryService } from './category.service.js';

const category = {
  _id: new Types.ObjectId(),
  title: 'Shirts',
  image: '/shirts.png',
  is_active: true,
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: null,
};
const id = category._id.toHexString();
const response = { ...category, _id: id };

function query<T>(value: T) {
  return { lean: () => ({ exec: async () => value }) };
}

function setup() {
  const sort = vi.fn().mockReturnValue(query([category]));
  const model = {
    create: vi.fn().mockResolvedValue(category),
    find: vi.fn().mockReturnValue({ sort }),
    findById: vi.fn().mockReturnValue(query(category)),
    findByIdAndUpdate: vi
      .fn()
      .mockReturnValue(query({ ...category, title: 'Tees' })),
    deleteOne: vi
      .fn()
      .mockReturnValue({ exec: async () => ({ deletedCount: 1 }) }),
  };
  const service = new CategoryService({
    categoryModel: model,
  } as unknown as DbService);
  return { service, model, sort };
}

describe('CategoryService', () => {
  it('creates, lists and finds categories with string IDs', async () => {
    const { service, model, sort } = setup();
    const input = { title: category.title, image: category.image };

    await expect(service.create(input)).resolves.toEqual(response);
    expect(model.create).toHaveBeenCalledWith(input);
    await expect(service.findAll()).resolves.toEqual([response]);
    expect(sort).toHaveBeenCalledWith({ _id: -1 });
    await expect(service.findOne(id)).resolves.toEqual(response);
    expect(model.findById).toHaveBeenCalledWith(id);
  });

  it('updates only the supplied fields and sets the update timestamp', async () => {
    const { service, model } = setup();

    await expect(service.update(id, { title: 'Tees' })).resolves.toEqual({
      ...response,
      title: 'Tees',
    });
    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      id,
      { $set: { title: 'Tees', updated_at: expect.any(String) } },
      { returnDocument: 'after', runValidators: true },
    );
    await expect(service.update(id, {})).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(model.findByIdAndUpdate).toHaveBeenCalledTimes(1);
  });

  it('deletes by ID and reports missing records', async () => {
    const { service, model } = setup();
    model.findById.mockReturnValue(query(null));
    model.findByIdAndUpdate.mockReturnValue(query(null));

    await expect(service.findOne(id)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.update(id, { title: 'Tees' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
    await expect(service.remove(id)).resolves.toBeUndefined();
    expect(model.deleteOne).toHaveBeenCalledWith({ _id: id });
    model.deleteOne.mockReturnValue({
      exec: async () => ({ deletedCount: 0 }),
    });
    await expect(service.remove(id)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('rejects an invalid ID before querying MongoDB', async () => {
    const { service, model } = setup();

    await expect(service.findOne('123')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    await expect(
      service.update('123', { title: 'Tees' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.remove('123')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(model.findById).not.toHaveBeenCalled();
    expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
    expect(model.deleteOne).not.toHaveBeenCalled();
  });
});
