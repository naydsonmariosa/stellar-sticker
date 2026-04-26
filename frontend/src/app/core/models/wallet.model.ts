export type WalletType = 'CUSTODIAL' | 'EXTERNAL' | 'PASSKEY_SMART_WALLET';
export type ExternalWalletProvider = 'freighter' | 'xbull' | 'walletconnect' | 'passkey';

export interface Wallet {
  id: string;
  userId: string;
  publicKey: string;
  walletType: WalletType;
  provider: string | null;
  contractAddress: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ConnectExternalWalletPayload {
  userId: string;
  publicKey: string;
  provider: ExternalWalletProvider;
  contractAddress?: string | null;
}
