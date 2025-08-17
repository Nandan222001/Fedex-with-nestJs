import { Controller, Post, Body, HttpException, HttpStatus } from '@nestjs/common';
import { FedexService } from './fedex.service';

@Controller('fedex')
export class FedexController {
  constructor(private readonly fedexService: FedexService) {}

  @Post('rate')
  async getRate(@Body() body: any) {
    const { destinationPostalCode, weight } = body;

    if (!destinationPostalCode || !weight) {
      throw new HttpException(
        'Missing destinationPostalCode or weight',
        HttpStatus.BAD_REQUEST,
      );
    }

    return this.fedexService.getRate(destinationPostalCode, weight);
  }

  @Post('ship')
  async createShipment(@Body() body: any) {
    if (!body.destinationPostalCode || !body.weight) {
      throw new HttpException(
        'Missing destinationPostalCode or weight',
        HttpStatus.BAD_REQUEST,
      );
    }

    return this.fedexService.createShipment(body);
  }
}
