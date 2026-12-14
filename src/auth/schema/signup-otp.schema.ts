import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ versionKey: false })
export class SignupOtp {
  @Prop({ type: String, required: true, unique: true })
  email: string;

  @Prop({ type: String, required: true })
  password_hash: string;

  @Prop({ type: String, required: true })
  otp_digest: string;

  @Prop({ type: Number, required: true })
  attempts_left: number;

  @Prop({ type: Date, required: true })
  resend_at: Date;

  @Prop({ type: Date, required: true, expires: 0 })
  expires_at: Date;
}

export const SignupOtpSchema = SchemaFactory.createForClass(SignupOtp);
