import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isObjectIdOrHexString } from 'mongoose';
import type { Model, Types } from 'mongoose';
import { HeroBanner } from './hero-banner.schema.js';
import type { CreateHeroBannerDto } from './hero-banner.dto.js';

@Injectable()
export class HeroBannerService {
  constructor(
    @InjectModel(HeroBanner.name) private readonly banners: Model<HeroBanner>,
  ) {}

  async create(input: CreateHeroBannerDto) {
    return this.toResponse(await this.banners.create(input));
  }

  async findAll(isActive?: boolean) {
    const filter = isActive === undefined ? {} : { is_active: isActive };
    const banners = await this.banners
      .find(filter)
      .sort({ _id: -1 })
      .lean()
      .exec();
    return banners.map((banner) => this.toResponse(banner));
  }

  async findOne(id: string) {
    this.validateId(id);
    const banner = await this.banners.findById(id).lean().exec();
    if (!banner) throw new NotFoundException('Hero banner not found.');
    return this.toResponse(banner);
  }

  async update(id: string, input: Partial<CreateHeroBannerDto>) {
    if (!Object.keys(input).length) {
      throw new BadRequestException('Send image_video or is_active.');
    }
    this.validateId(id);
    const banner = await this.banners
      .findByIdAndUpdate(
        id,
        { $set: input },
        { returnDocument: 'after', runValidators: true },
      )
      .lean()
      .exec();
    if (!banner) throw new NotFoundException('Hero banner not found.');
    return this.toResponse(banner);
  }

  async remove(id: string) {
    this.validateId(id);
    const result = await this.banners.deleteOne({ _id: id });
    if (!result.deletedCount)
      throw new NotFoundException('Hero banner not found.');
  }

  private validateId(id: string) {
    if (!isObjectIdOrHexString(id))
      throw new BadRequestException('Invalid hero banner ID.');
  }

  private toResponse(banner: HeroBanner & { _id: Types.ObjectId }) {
    const { _id, image_video, is_active, created_at, updated_at } = banner;
    return {
      _id: _id.toHexString(),
      image_video,
      is_active,
      created_at,
      updated_at,
    };
  }
}
