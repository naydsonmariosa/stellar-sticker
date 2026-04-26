export const API_PATHS = {
  users: {
    root: 'users',
  },
  wallets: {
    byUser: (userId: string) => `wallets/by-user/${userId}`,
    connectExternal: 'wallets/connect-external',
  },
  players: {
    root: 'players',
  },
  packs: {
    root: 'packs',
    byUser: (userId: string) => `packs/users/${userId}`,
    open: (packId: string) => `packs/${packId}/open`,
    openOwned: (userPackId: string) => `packs/owned/${userPackId}/open`,
  },
  album: {
    root: 'albums',
    byUser: (userId: string) => `albums/by-user/${userId}`,
    addSticker: (albumId: string) => `albums/${albumId}/stickers`,
  },
  stickers: {
    byOwner: (userId: string) => `stickers/owner/${userId}`,
    mint: (stickerId: string) => `stickers/${stickerId}/mint`,
    prepareExternalMint: (stickerId: string) => `stickers/${stickerId}/mint/external/prepare`,
    completeExternalMint: (stickerId: string) => `stickers/${stickerId}/mint/external/complete`,
    cancelMint: (stickerId: string) => `stickers/${stickerId}/mint/cancel`,
  },
} as const;
