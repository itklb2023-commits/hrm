import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const port = config.get<number>('app.port') || 3000;
  const env = config.get<string>('app.env');
  const logger = new Logger('Bootstrap');

  // Security
  app.use(helmet());

  // CORS
  app.enableCors({
    origin: true,
    credentials: true,
  });

  // Global prefix
  app.setGlobalPrefix('api/v1');

  // Validation pipe — validate DTO tự động
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,           // strip unknown properties
      forbidNonWhitelisted: true, // throw if unknown properties
      transform: true,            // auto-transform types
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Swagger — chỉ bật ở dev
  if (env !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('HRM API')
      .setDescription('Hệ thống Quản lý Nhân sự — API Documentation')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
    logger.log(`📚 Swagger UI: http://localhost:${port}/api/docs`);
  }

  await app.listen(port);
  logger.log(`🚀 HRM Backend running on http://localhost:${port} [${env}]`);
}

bootstrap();
