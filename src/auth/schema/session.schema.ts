import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';
import { User } from '../../user/schema/user.schema.js';

@Schema({ versionKey: false })
export class Session {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: User.name, required: true })
  user_id: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true })
  session_id: string;
}

export const SessionSchema = SchemaFactory.createForClass(Session);
