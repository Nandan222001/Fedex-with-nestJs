import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { FedexModule } from './fedex/fedex.module';

@Module({
  imports: [FedexModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
