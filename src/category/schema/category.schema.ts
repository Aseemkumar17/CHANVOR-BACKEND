import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import moment from 'moment';
import { Document, HydratedDocument } from 'mongoose';

@Schema()
export class Category extends Document {
  @Prop({ type: String })
  title: string;

  @Prop({ type: String })
  image: string;

  @Prop({ type: Boolean, default: true })
  is_active: boolean;

  @Prop({
    type: String,
    default: () => moment().toISOString(),
  })
  created_at: string;

  @Prop({ type: String, default: null })
  updated_at: string;
}

export type CategoryDocument = HydratedDocument<Category>;
export const CategoryModel = SchemaFactory.createForClass(Category);
