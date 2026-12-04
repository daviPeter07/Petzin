import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_PIPE } from '@nestjs/core';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { AppValidationPipe } from './common/pipes/app-validation.pipe';
import { appConfig } from './config/app.config';
import { validateEnv } from './config/env.validation';
import { AuthModule } from './modules/v1/auth/auth.module';
import { JwtAuthGuard } from './modules/v1/auth/guards/jwt-auth.guard';
import { CalendarModule } from './modules/v1/calendar/calendar.module';
import { DailyRatesModule } from './modules/v1/daily-rates/daily-rates.module';
import { DashboardModule } from './modules/v1/dashboard/dashboard.module';
import { HealthModule } from './modules/v1/health/health.module';
import { HealthRecordsModule } from './modules/v1/health-records/health-records.module';
import { KennelsModule } from './modules/v1/kennels/kennels.module';
import { OwnersModule } from './modules/v1/owners/owners.module';
import { PetsModule } from './modules/v1/pets/pets.module';
import { ReservationsModule } from './modules/v1/reservations/reservations.module';
import { SpeciesModule } from './modules/v1/species/species.module';
import { PrismaModule } from './prisma/prisma.module';
import { StorageModule } from './storage/storage.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig],
      validate: validateEnv,
    }),
    PrismaModule,
    StorageModule,
    AuthModule,
    HealthModule,
    OwnersModule,
    PetsModule,
    SpeciesModule,
    HealthRecordsModule,
    ReservationsModule,
    KennelsModule,
    DailyRatesModule,
    DashboardModule,
    CalendarModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_PIPE, useClass: AppValidationPipe },
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
  ],
})
export class AppModule {}
