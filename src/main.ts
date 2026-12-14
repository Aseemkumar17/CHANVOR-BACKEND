import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule, ObserveInstrument } from './app.module.js';
import {
  uploadsDirectory,
  uploadsPath,
} from './product/product-image-storage.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    instrument: ObserveInstrument,
  });
  app.enableCors({ origin: '*' });
  app.useStaticAssets(uploadsDirectory, {
    prefix: uploadsPath,
    index: false,
    setHeaders: (response) =>
      response.setHeader('X-Content-Type-Options', 'nosniff'),
  });
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Chanvor API')
    .setVersion('1.0')
    .addBearerAuth()
    .addApiKey({ type: 'apiKey', in: 'header', name: 'x-api-key' }, 'admin-key')
    .build();
  SwaggerModule.setup('docs', app, () =>
    SwaggerModule.createDocument(app, swaggerConfig),
  );
  await app.listen(process.env.PORT ?? 3001);
}
await bootstrap();
