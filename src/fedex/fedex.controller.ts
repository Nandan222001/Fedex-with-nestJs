import { Controller, Post,Put, Body, HttpException, HttpStatus } from '@nestjs/common';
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

  @Put('ship/cancel')
  async cancelShipment(@Body() body: any) {
    const { shipmentId } = body;

    if (!shipmentId) {
      throw new HttpException(
        'Missing shipmentId',
        HttpStatus.BAD_REQUEST,
      );
    }

    return this.fedexService.cancelShipment(shipmentId);
  }

}
