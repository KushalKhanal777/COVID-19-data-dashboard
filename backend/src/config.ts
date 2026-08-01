const isProduction = process.env.NODE_ENV === 'production'
const jwtSecret = process.env.JWT_SECRET ?? 'dev-secret-change-me'

if (isProduction && (process.env.JWT_SECRET === undefined || process.env.JWT_SECRET === 'dev-secret-change-me')) {
  throw new Error('JWT_SECRET must be set to a strong random value in production')
}

export const config = {
  port: Number(process.env.PORT ?? 8080),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  covidApiBase: process.env.COVID_API_BASE ?? 'https://disease.sh/v3/covid-19',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  databaseUrl: process.env.DATABASE_URL ?? '',
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  cacheTtlMs: 8 * 60 * 1000,
  refreshIntervalMs: 10 * 60 * 1000,
  isProduction,
} as const
