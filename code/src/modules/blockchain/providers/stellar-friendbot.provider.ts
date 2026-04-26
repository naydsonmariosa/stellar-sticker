import { Injectable, Logger } from '@nestjs/common';
import { StellarNetworkProvider } from './stellar-network.provider';

@Injectable()
export class StellarFriendbotProvider {
  private readonly logger = new Logger(StellarFriendbotProvider.name);

  constructor(private readonly networkProvider: StellarNetworkProvider) {}

  async fundIfTestnet(publicKey: string): Promise<void> {
    if (!this.networkProvider.isTestnet()) {
      return;
    }

    const response = await fetch(
      `https://friendbot.stellar.org?addr=${encodeURIComponent(publicKey)}`,
    );

    if (!response.ok) {
      this.logger.warn(
        `Friendbot funding skipped for ${publicKey}: ${response.status}`,
      );
    }
  }
}
