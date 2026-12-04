import { Module } from '@nestjs/common';
import { KennelsController } from './kennels.controller';
import { KennelsService } from './kennels.service';

@Module({
  controllers: [KennelsController],
  providers: [KennelsService],
})
export class KennelsModule {}
