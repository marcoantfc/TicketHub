import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';

import {
  DocumentBuilder,
  SwaggerModule,
} from '@nestjs/swagger';

import { AppModule } from './app.module.js';

async function bootstrap() {

  const app = await NestFactory.create(AppModule);

  // Permitir solicitudes desde Angular
  app.enableCors({
    origin: 'http://localhost:4200',

    methods: [
      'GET',
      'POST',
      'PATCH',
      'DELETE',
      'OPTIONS',
    ],

    allowedHeaders: [
      'Content-Type',
      'Authorization',
    ],
  });

  // Validación global de los DTO
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Configuración de Swagger
  const config = new DocumentBuilder()
    .setTitle('TicketHub API')
    .setDescription(
      'Multi-tenant enterprise ticket management REST API',
    )
    .setVersion('1.0')
    .addTag('Tickets')
    .addTag('Authentication')
    .addBearerAuth()
    .build();

  if (process.env.NODE_ENV !== 'production') {

    const document = SwaggerModule.createDocument(
      app,
      config,
    );

    SwaggerModule.setup('docs', app, document);
  }

  const port = process.env.PORT ?? 3000;

  await app.listen(port);

  console.log(`API: http://localhost:${port}`);
}

void bootstrap();