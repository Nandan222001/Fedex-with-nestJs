import { Module } from '@nestjs/common';
import { FedexService } from './fedex.service';
import { FedexController } from './fedex.controller';

@Module({
  controllers: [FedexController],
  providers: [FedexService],
})
export class FedexModule {}
