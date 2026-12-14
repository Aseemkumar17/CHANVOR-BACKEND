import { Module } from '@nestjs/common';
import { ProductService } from './product.service.js';
import { ProductController } from './product.controller.js';
import { ProductWriteGuard } from './product-write.guard.js';

@Module({
  controllers: [ProductController],
  providers: [ProductService, ProductWriteGuard],
})
export class ProductModule {}
