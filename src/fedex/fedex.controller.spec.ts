import { Test, TestingModule } from '@nestjs/testing';
import { FedexController } from './fedex.controller';

describe('FedexController', () => {
  let controller: FedexController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FedexController],
    }).compile();

    controller = module.get<FedexController>(FedexController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
