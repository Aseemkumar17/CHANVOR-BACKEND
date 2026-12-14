import {
  BadRequestException,
  NotFoundException,
  ValidationPipe,
} from '@nestjs/common';
import { Types } from 'mongoose';
import type { Model } from 'mongoose';
import { UpdateStatusDto } from '../common/update-status.dto.js';
import { CreateHeroBannerDto, UpdateHeroBannerDto } from './hero-banner.dto.js';
import type { HeroBanner } from './hero-banner.schema.js';
import { HeroBannerService } from './hero-banner.service.js';

const pipe = new ValidationPipe({ transform: true, whitelist: true });

describe('Hero Banner', () => {
  it('trims the media reference and preserves explicit inactive status', async () => {
    expect(
      await pipe.transform(
        { image_video: ' /hero.mp4 ', is_active: false },
        { type: 'body', metatype: CreateHeroBannerDto },
      ),
    ).toEqual({
      image_video: '/hero.mp4',
      is_active: false,
    });
  });

  it('rejects empty media, empty updates, and non-boolean statuses', async () => {
    await expect(
      pipe.transform(
        { image_video: ' ' },
        { type: 'body', metatype: CreateHeroBannerDto },
      ),
    ).rejects.toThrow(BadRequestException);
    const update = await pipe.transform(
      {},
      { type: 'body', metatype: UpdateHeroBannerDto },
    );
    const service = new HeroBannerService({} as Model<HeroBanner>);
    await expect(
      service.update(new Types.ObjectId().toHexString(), update),
    ).rejects.toThrow(BadRequestException);
    await expect(
      pipe.transform(
        { is_active: 'false' },
        { type: 'body', metatype: UpdateStatusDto },
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('updates only the supplied fields and returns the updated banner', async () => {
    const id = new Types.ObjectId();
    const banner = { _id: id, image_video: '/hero.mp4', is_active: false };
    const findByIdAndUpdate = vi.fn().mockReturnValue({
      lean: () => ({ exec: async () => banner }),
    });
    const service = new HeroBannerService({
      findByIdAndUpdate,
    } as unknown as Model<HeroBanner>);

    expect(
      await service.update(id.toHexString(), { is_active: false }),
    ).toMatchObject({
      ...banner,
      _id: id.toHexString(),
    });
    expect(findByIdAndUpdate).toHaveBeenCalledWith(
      id.toHexString(),
      { $set: { is_active: false } },
      { returnDocument: 'after', runValidators: true },
    );
  });

  it('rejects malformed IDs and reports a missing banner on delete', async () => {
    const deleteOne = vi.fn().mockResolvedValue({ deletedCount: 0 });
    const service = new HeroBannerService({
      deleteOne,
    } as unknown as Model<HeroBanner>);
    await expect(service.remove('invalid')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(deleteOne).not.toHaveBeenCalled();
    await expect(
      service.remove(new Types.ObjectId().toHexString()),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
