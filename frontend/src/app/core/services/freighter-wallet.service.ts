import { Injectable } from '@angular/core';
import {
  getNetwork,
  isConnected,
  requestAccess,
  signTransaction,
} from '@stellar/freighter-api';

export interface FreighterConnection {
  publicKey: string;
  network: string;
}

@Injectable({ providedIn: 'root' })
export class FreighterWalletService {
  async connect(): Promise<FreighterConnection> {
    const connected = await isConnected();
    if (connected.error || !connected.isConnected) {
      throw new Error('Freighter não encontrado. Instale ou habilite a extensão no navegador.');
    }

    const access = await requestAccess();
    if (access.error || !access.address) {
      throw new Error('Não foi possível acessar a carteira Freighter.');
    }

    const network = await getNetwork();
    if (network.error || network.network !== 'TESTNET') {
      throw new Error('Selecione a rede TESTNET no Freighter antes de conectar.');
    }

    return {
      publicKey: access.address,
      network: network.network,
    };
  }

  async signTransaction(
    transactionXdr: string,
    networkPassphrase: string,
    publicKey: string,
  ): Promise<string> {
    const signed = await signTransaction(transactionXdr, {
      networkPassphrase,
      address: publicKey,
    });

    if (signed.error || !signed.signedTxXdr) {
      throw new Error('Assinatura recusada ou cancelada no Freighter.');
    }

    return signed.signedTxXdr;
  }
}
