import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import moment from 'moment';
import {
  Document,
  HydratedDocument,
  Schema as MongooseSchema,
  Types,
} from 'mongoose';
import { Category } from '../../category/schema/category.schema.js';

@Schema()
export class Product extends Document {
  @Prop({ type: String })
  title: string;

  @Prop({ type: String })
  description: string;

  @Prop({ type: Number })
  price: number;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: Category.name,
    index: true,
  })
  category_id?: Types.ObjectId;

  @Prop({ type: [String], default: [] })
  product_image: string[];

  @Prop({ type: String })
  product_code: string;

  @Prop({ type: String })
  product_video: string;

  @Prop({ type: String })
  product_color: string;

  @Prop({ type: String })
  product_type: string;

  @Prop({ type: [String], default: [] })
  product_highlights: string[];

  @Prop({ type: String })
  product_style?: string;

  @Prop({ type: String })
  product_fit?: string;

  @Prop({ type: String })
  product_brand?: string;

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

export type ProductDocument = HydratedDocument<Product>;
export const ProductModel = SchemaFactory.createForClass(Product);
