export const appConfig = () => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3333),
  apiPrefix: process.env.API_PREFIX ?? 'api/v1',
  apiDocsPath: process.env.API_DOCS_PATH ?? 'api/docs',
  swaggerEnabled: process.env.SWAGGER_ENABLED !== 'false',
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  databaseUrl: process.env.DATABASE_URL,
  hotelTimeZone: process.env.HOTEL_TIMEZONE ?? 'America/Manaus',
  jwtSecret: process.env.JWT_SECRET,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
});

export type AppConfig = ReturnType<typeof appConfig>;
