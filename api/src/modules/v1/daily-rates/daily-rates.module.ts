import { Module } from '@nestjs/common';
import { DailyRatesController } from './daily-rates.controller';
import { DailyRatesService } from './daily-rates.service';

@Module({
  controllers: [DailyRatesController],
  providers: [DailyRatesService],
})
export class DailyRatesModule {}
