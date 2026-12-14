import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })
export class HeroBanner {
  @Prop({ type: String, required: true, maxlength: 2048 })
  image_video: string;

  @Prop({ type: Boolean, default: true })
  is_active: boolean;

  created_at: Date;
  updated_at: Date;
}

export const HeroBannerSchema = SchemaFactory.createForClass(HeroBanner);
