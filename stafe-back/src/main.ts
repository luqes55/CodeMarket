import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { CategoriesSeed } from './seed/categories.seed';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    rawBody: true,
  });


  app.setGlobalPrefix('api');
  app.enableCors();

  const config = new DocumentBuilder()
    .setTitle('Vitrina Comercial API')
    .setDescription('API para la plataforma comercial de Santa Fe de Antioquia')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('docs', app, document);

  const seed = app.get(CategoriesSeed);
  await seed.run();

  await app.listen(process.env.PORT ?? 3001);
}

bootstrap();