import Joi from 'joi';

const envSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().port().default(3333),
  API_PREFIX: Joi.string().default('api/v1'),
  API_DOCS_PATH: Joi.string().default('api/docs'),
  SWAGGER_ENABLED: Joi.boolean().truthy('true').falsy('false').default(true),
  CORS_ORIGINS: Joi.string().default('http://localhost:3000'),
  HOTEL_TIMEZONE: Joi.string()
    .custom((value: string, helpers) =>
      isValidTimeZone(value) ? value : helpers.error('any.invalid'),
    )
    .default('America/Manaus')
    .messages({ 'any.invalid': 'HOTEL_TIMEZONE deve ser um fuso IANA válido' }),
  DATABASE_URL: Joi.string()
    .uri({ scheme: ['postgresql', 'postgres'] })
    .required(),
  JWT_SECRET: Joi.string().min(32).required(),
  JWT_REFRESH_SECRET: Joi.string().min(32).required(),
  JWT_EXPIRES_IN: Joi.string().default('1d'),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),
  STORAGE_ENDPOINT: Joi.string()
    .uri({ scheme: ['http', 'https'] })
    .default('http://localhost:9000'),
  STORAGE_PUBLIC_URL: Joi.string()
    .uri({ scheme: ['http', 'https'] })
    .default('http://localhost:9000'),
  STORAGE_REGION: Joi.string().default('us-east-1'),
  STORAGE_BUCKET: Joi.string()
    .pattern(/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/)
    .default('petzin'),
  STORAGE_ACCESS_KEY: Joi.string().min(3).required(),
  STORAGE_SECRET_KEY: Joi.string().min(8).required(),
}).unknown(true);

export function validateEnv(config: Record<string, unknown>) {
  const result = envSchema.validate(config, {
    abortEarly: false,
    convert: true,
  });

  if (result.error) {
    const details = result.error.details
      .map((detail) => detail.message)
      .join(', ');
    throw new Error(`Configuração inválida: ${details}`);
  }

  return result.value as Record<string, unknown>;
}

function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return true;
  } catch {
    return false;
  }
}
