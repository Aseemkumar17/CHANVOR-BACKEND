import { Module } from '@nestjs/common';
import { MailHelper } from './mail.helper.js';

@Module({
  providers: [MailHelper],
  exports: [MailHelper],
})
export class HelperModule {}
