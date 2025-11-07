import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import * as express from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    rawBody: true,
  });
  
  // Configure express to handle raw body for Stripe webhooks
  app.use('/subscriptions/webhook', express.raw({ type: 'application/json' }));

  // Enable CORS
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:4200',
    credentials: true,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Global exception filter
  app.useGlobalFilters(new HttpExceptionFilter());

  // Root route handler
  app.getHttpAdapter().get('/', (req, res) => {
    res.json({
      message: 'AI Resume Builder API',
      version: '1.0',
      documentation: '/api',
      frontend: process.env.FRONTEND_URL || 'http://localhost:4200',
      endpoints: {
        auth: '/auth',
        resumes: '/resumes',
        coverLetters: '/cover-letters',
        templates: '/templates',
        subscriptions: '/subscriptions',
        analytics: '/analytics',
        ai: '/ai',
      },
    });
  });

  // Swagger API documentation
  const config = new DocumentBuilder()
    .setTitle('AI Resume Builder API')
    .setDescription('SaaS-level AI Resume Builder Platform API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
}
bootstrap();

