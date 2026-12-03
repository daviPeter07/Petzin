import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { SWAGGER_BEARER_AUTH } from '@/utils/constants/app.constants';

export function setupSwagger(app: INestApplication) {
  const configService = app.get(ConfigService);

  if (!configService.get<boolean>('swaggerEnabled')) {
    return;
  }

  const swaggerConfig = new DocumentBuilder()
    .setTitle('PetzIn API')
    .setDescription(
      [
        'API REST do sistema de hospedagem de pets PetzIn.',
        '',
        'As rotas usam o prefixo /api/v1 e são privadas por padrão: envie o access token no header Authorization: Bearer <token>.',
        'Para testar: register (ou login) → copie o accessToken → botão "Authorize".',
      ].join('\n'),
    )
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Access token retornado por /api/v1/auth/login.',
      },
      SWAGGER_BEARER_AUTH,
    )
    .addTag('Autenticação', 'Cadastro, login e sessão.')
    .addTag('Health', 'Disponibilidade da API e do banco.')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);

  SwaggerModule.setup(
    configService.get<string>('apiDocsPath') ?? 'api/docs',
    app,
    document,
    {
      customSiteTitle: 'PetzIn API Docs',
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
      },
    },
  );
}
