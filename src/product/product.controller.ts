import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  PayloadTooLargeException,
  Patch,
  Post,
  Query,
  FileTypeValidator,
  ParseFilePipe,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { ProductService } from './product.service.js';
import { UpdateStatusDto } from '../common/update-status.dto.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { ProductWriteGuard } from './product-write.guard.js';
import { saveProductMedia } from './product-image-storage.js';

const maxProductImageBytes = 5 * 1024 * 1024;

const productFields = {
  category_id: { type: 'string', nullable: true },
  title: { type: 'string', minLength: 1, maxLength: 2048 },
  price: { type: 'number', minimum: 0 },
  description: { type: 'string', maxLength: 10000 },
  product_code: { type: 'string', maxLength: 2048 },
  product_video: { type: 'string', maxLength: 2048 },
  product_color: { type: 'string', maxLength: 2048, example: 'Navy Blue' },
  product_type: { type: 'string', maxLength: 2048 },
  product_highlights: {
    type: 'array',
    items: { type: 'string', minLength: 1, maxLength: 2048 },
    example: ['Premium Minimal Design', 'Relaxed Oversized Fit'],
  },
  product_style: {
    type: 'string',
    maxLength: 2048,
    example: 'Premium Minimal Streetwear',
  },
  product_fit: { type: 'string', maxLength: 2048, example: 'Oversized' },
  product_brand: { type: 'string', maxLength: 2048, example: 'CHANVOR' },
  product_image: {
    type: 'array',
    items: { type: 'string', maxLength: 2048 },
    example: ['/uploads/product.png'],
  },
};

const productResponse = {
  type: 'object',
  properties: {
    _id: { type: 'string' },
    ...productFields,
    product_style: { ...productFields.product_style, nullable: true },
    product_fit: { ...productFields.product_fit, nullable: true },
    product_brand: { ...productFields.product_brand, nullable: true },
    is_active: { type: 'boolean' },
    created_at: { type: 'string', format: 'date-time' },
    updated_at: { type: 'string', format: 'date-time', nullable: true },
  },
};

@ApiTags('Product')
@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @ApiCreatedResponse({ schema: productResponse })
  @ApiOperation({ summary: 'Create a product' })
  @ApiSecurity('admin-key')
  @ApiBody({ type: CreateProductDto })
  @UseGuards(ProductWriteGuard)
  create(@Body() body: CreateProductDto) {
    return this.productService.create(body);
  }

  @Get()
  @ApiOkResponse({ schema: { type: 'array', items: productResponse } })
  @ApiOperation({ summary: 'List products' })
  @ApiQuery({ name: 'is_active', required: false, type: Boolean })
  @ApiQuery({ name: 'category_id', required: false, type: String })
  findAll(
    @Query('is_active') isActive?: string,
    @Query('category_id') categoryId?: string,
  ) {
    if (isActive !== undefined && isActive !== 'true' && isActive !== 'false') {
      throw new BadRequestException('is_active must be true or false.');
    }
    return this.productService.findAll(
      isActive === undefined ? undefined : isActive === 'true',
      categoryId,
    );
  }

  @Get(':id')
  @ApiOkResponse({ schema: productResponse })
  @ApiOperation({ summary: 'Get product details' })
  findOne(@Param('id') id: string) {
    return this.productService.findOne(id);
  }

  @Patch(':id')
  @ApiOkResponse({ schema: productResponse })
  @ApiOperation({ summary: 'Update a product' })
  @ApiSecurity('admin-key')
  @ApiBody({ type: UpdateProductDto })
  @UseGuards(ProductWriteGuard)
  update(@Param('id') id: string, @Body() body: UpdateProductDto) {
    return this.productService.update(id, body);
  }

  @Patch(':id/status')
  @ApiOkResponse({ schema: productResponse })
  @ApiOperation({ summary: 'Activate or deactivate a product' })
  @ApiSecurity('admin-key')
  @ApiBody({ type: UpdateStatusDto })
  @UseGuards(ProductWriteGuard)
  setActive(@Param('id') id: string, @Body() body: UpdateStatusDto) {
    return this.productService.setActive(id, body.is_active);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a product' })
  @ApiSecurity('admin-key')
  @UseGuards(ProductWriteGuard)
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.productService.remove(id);
  }

  @Post('upload-image')
  @ApiOperation({
    summary: 'Upload a product image or video',
    description: 'JPEG, PNG, GIF, WebP, MP4, WebM or MOV, up to 5 MiB.',
  })
  @ApiSecurity('admin-key')
  @ApiConsumes('multipart/form-data')
  @ApiCreatedResponse({
    schema: {
      type: 'object',
      properties: { path: { type: 'string', example: '/uploads/product.png' } },
    },
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['image'],
      properties: { image: { type: 'string', format: 'binary' } },
    },
  })
  @UseGuards(ProductWriteGuard)
  @UseInterceptors(
    FileInterceptor('image', {
      // Leave room for the exact maximum across multipart boundary handling.
      limits: { fileSize: maxProductImageBytes + 1, files: 1 },
    }),
  )
  uploadImage(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new FileTypeValidator({
            fileType:
              /^(?:image\/(?:jpeg|png|webp|gif)|video\/(?:mp4|webm|quicktime))$/,
            overrideMimeType: true,
            errorMessage:
              'Upload a JPEG, PNG, GIF, WebP, MP4, WebM or MOV file.',
          }),
        ],
      }),
    )
    file: {
      mimetype: string;
      buffer: Buffer;
    },
  ) {
    if (file.buffer.length > maxProductImageBytes) {
      throw new PayloadTooLargeException('File must be 5 MiB or smaller.');
    }
    return saveProductMedia(file);
  }
}
