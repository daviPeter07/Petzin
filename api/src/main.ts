import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { setupSwagger } from './config/swagger.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  app.setGlobalPrefix(configService.getOrThrow<string>('apiPrefix'));
  app.enableCors({ origin: configService.get<string[]>('corsOrigins') });
  app.enableShutdownHooks();

  setupSwagger(app);

  const port = configService.getOrThrow<number>('port');
  await app.listen(port);

  Logger.log(`API ouvindo na porta ${port}`, 'Bootstrap');
}

void bootstrap();
