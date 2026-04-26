import { Injectable } from '@nestjs/common';
import { Horizon, Networks } from 'stellar-sdk';

export type StellarNetwork = 'testnet' | 'public';

@Injectable()
export class StellarNetworkProvider {
  get network(): StellarNetwork {
    return process.env.STELLAR_NETWORK === 'public' ? 'public' : 'testnet';
  }

  get passphrase(): string {
    return this.network === 'public' ? Networks.PUBLIC : Networks.TESTNET;
  }

  get horizonUrl(): string {
    return this.network === 'public'
      ? 'https://horizon.stellar.org'
      : 'https://horizon-testnet.stellar.org';
  }

  createServer(): Horizon.Server {
    return new Horizon.Server(this.horizonUrl);
  }

  isTestnet(): boolean {
    return this.network === 'testnet';
  }
}
