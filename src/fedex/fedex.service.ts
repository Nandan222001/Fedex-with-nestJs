import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import fetch from 'node-fetch';

@Injectable()
export class FedexService {
  private readonly baseUrl: string;
  private readonly accountNumber: string;
  private readonly apiKey: string;
  private readonly apiSecret: string;

  constructor() {
    // Ensure environment variables are present, throw error if missing
    this.baseUrl = process.env.FEDEX_BASE_URL ?? '';
    this.accountNumber = process.env.FEDEX_ACCOUNT_NUMBER ?? '';
    this.apiKey = process.env.FEDEX_API_KEY ?? '';
    this.apiSecret = process.env.FEDEX_API_SECRET ?? '';
    console.log("NandanSingh :- ",this.accountNumber);
    if (!this.baseUrl || !this.accountNumber || !this.apiKey || !this.apiSecret) {
      throw new Error('Missing required FedEx environment variables');
    }
  }

  private async getAccessToken(): Promise<string> {
    const params = new URLSearchParams();
    params.append('grant_type', 'client_credentials');
    params.append('client_id', this.apiKey);
    params.append('client_secret', this.apiSecret);

    const response = await fetch(`${this.baseUrl}/oauth/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error('FedEx Auth Failed: ' + error);
    }

    // JSON is `unknown`, so cast it to expected type
    const data = (await response.json()) as { access_token: string };
    return data.access_token;
  }

  async getRate(destinationPostalCode: string, weight: number) {
    const token = await this.getAccessToken();
    console.log("Nandan Singh");
    const rateRequest = {
      accountNumber: {
        value: process.env.FEDEX_ACCOUNT_NUMBER,
      },
      requestedShipment: {
        dropoffType: "REGULAR_PICKUP",
        serviceType: "FEDEX_GROUND",
        packagingType: "YOUR_PACKAGING",
        shipper: {
          address: {
            streetLines: ["10 FedEx Parkway"],
            city: "Memphis",
            stateOrProvinceCode: "TN",
            postalCode: "38116",
            countryCode: "US",
          },
        },
        recipient: {
          address: {
            streetLines: ["123 Main Street"],
            city: "New York",
            stateOrProvinceCode: "NY",
            postalCode: "10001",
            countryCode: "US",
            residential: false,
          },
        },
        pickupType: "USE_SCHEDULED_PICKUP",
        rateRequestType: ["ACCOUNT", "LIST"],
        requestedPackageLineItems: [
          {
            weight: {
              units: "LB",
              value: 2.0,
            },
            dimensions: {
              length: 10,
              width: 5,
              height: 5,
              units: "IN",
            },
          },
        ],
      },
    };
    


    const response = await fetch(`${this.baseUrl}/rate/v1/rates/quotes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(rateRequest),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error('Rate Request Failed: ' + error);
    }

    return (await response.json()) as any; 
  }

  async createShipment(body: any) {
  const token = await this.getAccessToken();

  const shipmentRequest = {
    accountNumber: { value: this.accountNumber },
    labelResponseOptions: 'LABEL',
    requestedShipment: {
      shipper: {
        contact: {
          personName: 'Sender Name',
          phoneNumber: '1234567890',
        },
        address: {
          streetLines: ['123 Sender St'],
          city: 'New York',
          stateOrProvinceCode: 'NY',
          postalCode: '10001',
          countryCode: 'US',
        },
      },
      labelSpecification: {
        imageType: 'PDF',
        labelStockType: 'PAPER_85X11_TOP_HALF_LABEL',
      },
      recipients: [
        {
          contact: {
            personName: body.recipientName || 'Recipient',
            phoneNumber: body.recipientPhone || '0987654321',
          },
          address: {
            streetLines: ['456 Receiver St'],
            city: 'Los Angeles',
            stateOrProvinceCode: 'CA',
            postalCode: body.destinationPostalCode,
            countryCode: 'US',
          },
        },
      ],
      pickupType: 'USE_SCHEDULED_PICKUP',
      shippingChargesPayment: {
        paymentType: 'SENDER',
        payor: {
          responsibleParty: {
            accountNumber: { value: this.accountNumber },
            address: { countryCode: 'US' },
          },
        },
      },
      serviceType: 'FEDEX_GROUND',
      packagingType: 'YOUR_PACKAGING',
      requestedPackageLineItems: [ // <-- corrected!
        {
          sequenceNumber: 1,
          weight: {
            units: 'LB',
            value: body.weight,
          },
        },
      ],
    },
  };
  
  


  const response = await fetch(`${this.baseUrl}/ship/v1/shipments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(shipmentRequest),
  });
  console.log("Nandna Response :- ",response);

  const raw = await response.text();

  if (!response.ok) {
    console.error('FedEx Shipment Error:', raw);
    throw new Error('Shipment Failed: ' + raw);
  }

  return JSON.parse(raw);
}
async cancelShipment(shipmentId: string) {
  const token = await this.getAccessToken();

  const cancelRequest = {
    accountNumber: { value: this.accountNumber },
    trackingNumber: shipmentId, 
  };

  const response = await fetch(`${this.baseUrl}/ship/v1/shipments/cancel`, {
    method: 'Put',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(cancelRequest),
  });

  const raw = await response.text();

  if (!response.ok) {
    console.error('FedEx Cancel Error:', raw);
    throw new HttpException(
      'Cancel Shipment Failed: ' + raw,
      HttpStatus.BAD_REQUEST,
    );
  }

  return JSON.parse(raw);
}

}
