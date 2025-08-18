// RPC 配置常量
export const CHAIN_IDS = {
  ETHEREUM: 1,
  BSC: 56,
  SOLANA: 101,
} as const;

export const RPCS = {
  [CHAIN_IDS.ETHEREUM]: "https://eth.merkle.io/",
  [CHAIN_IDS.BSC]: "https://bsc-dataseed.binance.org/",
} as const;

export const BLOCK_EXPLORER_URLS = {
  [CHAIN_IDS.SOLANA]: "https://solscan.io/",
} as const;

// 备用 RPC 端点列表
export const BACKUP_RPCS = {
  [CHAIN_IDS.ETHEREUM]: [
    "https://eth.merkle.io/", // 主要端点
    "https://ethereum.publicnode.com",
    "https://eth.llamarpc.com",
    "https://rpc.ankr.com/eth",
    "https://cloudflare-eth.com",
  ],
  [CHAIN_IDS.BSC]: [
    "https://bsc-dataseed.binance.org/", // 主要端点
    "https://bsc-dataseed1.binance.org",
    "https://bsc-dataseed2.binance.org",
    "https://bsc-dataseed3.binance.org",
    "https://bsc-dataseed4.binance.org",
    "https://bsc.nodereal.io",
  ],
  [CHAIN_IDS.SOLANA]: [
    "https://api.mainnet-beta.solana.com",
    "https://solana-api.projectserum.com",
    "https://rpc.ankr.com/solana",
    "https://solana.public-rpc.com",
  ],
} as const;
