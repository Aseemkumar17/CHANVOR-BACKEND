import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseBoolPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBody,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { UpdateStatusDto } from '../common/update-status.dto.js';
import { CreateHeroBannerDto, UpdateHeroBannerDto } from './hero-banner.dto.js';
import { HeroBannerService } from './hero-banner.service.js';

const bannerFields = {
  image_video: {
    type: 'string',
    maxLength: 2048,
    example: 'https://cdn.example.com/hero.mp4',
  },
  is_active: { type: 'boolean' },
};

const bannerResponse = {
  type: 'object',
  properties: {
    _id: { type: 'string' },
    ...bannerFields,
    created_at: { type: 'string', format: 'date-time' },
    updated_at: { type: 'string', format: 'date-time' },
  },
};

@ApiTags('Hero Banner')
@Controller('hero-banner')
export class HeroBannerController {
  constructor(private readonly banners: HeroBannerService) {}

  @Post()
  @ApiOperation({ summary: 'Create a hero banner' })
  @ApiBody({ type: CreateHeroBannerDto })
  @ApiCreatedResponse({ schema: bannerResponse })
  create(@Body() body: CreateHeroBannerDto) {
    return this.banners.create(body);
  }

  @Get()
  @ApiOperation({ summary: 'List hero banners' })
  @ApiQuery({ name: 'is_active', required: false, type: Boolean })
  @ApiOkResponse({ schema: { type: 'array', items: bannerResponse } })
  findAll(
    @Query('is_active', new ParseBoolPipe({ optional: true }))
    isActive?: boolean,
  ) {
    return this.banners.findAll(isActive);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get hero banner details' })
  @ApiOkResponse({ schema: bannerResponse })
  findOne(@Param('id') id: string) {
    return this.banners.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a hero banner' })
  @ApiBody({ type: UpdateHeroBannerDto })
  @ApiOkResponse({ schema: bannerResponse })
  update(@Param('id') id: string, @Body() body: UpdateHeroBannerDto) {
    return this.banners.update(id, body);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Activate or deactivate a hero banner' })
  @ApiBody({ type: UpdateStatusDto })
  @ApiOkResponse({ schema: bannerResponse })
  setActive(@Param('id') id: string, @Body() body: UpdateStatusDto) {
    return this.banners.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a hero banner' })
  @ApiNoContentResponse()
  remove(@Param('id') id: string) {
    return this.banners.remove(id);
  }
}
