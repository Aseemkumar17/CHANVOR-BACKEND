import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HeroBannerController } from './hero-banner.controller.js';
import { HeroBanner, HeroBannerSchema } from './hero-banner.schema.js';
import { HeroBannerService } from './hero-banner.service.js';
import { ProductWriteGuard } from '../product/product-write.guard.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: HeroBanner.name, schema: HeroBannerSchema },
    ]),
  ],
  controllers: [HeroBannerController],
  providers: [HeroBannerService, ProductWriteGuard],
})
export class HeroBannerModule {}
