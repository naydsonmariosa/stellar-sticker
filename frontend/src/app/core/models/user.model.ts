export interface User {
  id: string;
  name: string;
  email: string;
  walletPublicKey: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  walletPublicKey: string;
}

export interface CreateUserPayload {
  name: string;
  email: string;
}
