import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import moment from 'moment';
import {
  Document,
  HydratedDocument,
  Schema as MongooseSchema,
  Types,
} from 'mongoose';
import { Product } from '../../product/schema/product.schema.js';

@Schema()
export class User extends Document {
  @Prop({ type: String })
  full_name: string;

  @Prop({ type: String })
  image: string;

  @Prop({ type: String, trim: true, lowercase: true })
  email: string;

  @Prop({ type: String, unique: true, sparse: true, select: false })
  google_sub?: string;

  @Prop({
    type: [{ type: MongooseSchema.Types.ObjectId, ref: Product.name }],
    default: [],
  })
  is_fav: Types.ObjectId[];

  @Prop({ type: String, select: false })
  password?: string;

  @Prop({ type: String, select: false })
  password_hash?: string;

  @Prop({ type: String })
  dob: string;

  @Prop({ type: String })
  gender: string;

  @Prop({
    type: String,
    default: () => moment().toISOString(),
  })
  created_at: string;

  @Prop({ type: String, default: null })
  updated_at: string;
}

export type UserDocument = HydratedDocument<User>;
export const UserModel = SchemaFactory.createForClass(User);
UserModel.index(
  { email: 1 },
  {
    unique: true,
    partialFilterExpression: { password_hash: { $type: 'string' } },
  },
);
