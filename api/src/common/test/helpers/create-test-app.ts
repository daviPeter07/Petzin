import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '@/app.module';
import { PrismaService } from '@/prisma/prisma.service';

export type TestApp = {
  app: INestApplication<App>;
  prisma: PrismaService;
  api: () => ReturnType<typeof request>;
  close: () => Promise<void>;
};

export async function createTestApp(): Promise<TestApp> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleRef.createNestApplication<INestApplication<App>>();
  app.setGlobalPrefix(app.get(ConfigService).getOrThrow<string>('apiPrefix'));
  await app.init();

  return {
    app,
    prisma: app.get(PrismaService),
    api: () => request(app.getHttpServer()),
    close: () => app.close(),
  };
}
