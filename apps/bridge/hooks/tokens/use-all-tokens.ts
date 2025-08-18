import { useMemo } from "react";

import { MultiChainToken } from "@/types/token";

// 模拟的代币数据
const mockTokens: MultiChainToken[] = [
  // 自定义代币 (多链版本)
  {
    1: {
      address: "0xfb072b42907dA2Bf7A8E8cB5dCAa790D45Fd81a8",
      bridges: [56, 101],
      chainId: 1,
      decimals: 18,
      logoURI:
        "https://assets.coingecko.com/coins/images/279/small/ethereum.png",
      name: "Sidekick",
      symbol: "SK",
    },
    56: {
      address: "0x0A73d885CdD66adF69c6D64c0609e55C527dB2BE",
      bridges: [1, 101],
      chainId: 56,
      decimals: 18,
      logoURI:
        "https://assets.coingecko.com/coins/images/279/small/ethereum.png",
      name: "Sidekick",
      symbol: "SK",
    },
    101: {
      address: "ERpDpYmuifJUKbaB1Dv9hnJ67RM21Jujmxz18JCeDzbr",
      bridges: [1, 56],
      chainId: 101,
      decimals: 9,
      logoURI:
        "https://assets.coingecko.com/coins/images/279/small/ethereum.png",
      name: "Sidekick",
      symbol: "SK",
    },
  },
];

export function useAllTokens(): {
  isFetching: boolean;
  data: MultiChainToken[];
} {
  // const backendTokens = useBackendTokens();
  // const customTokenLists = useCustomTokenLists();
  // const customTokens = useSettingsState.useCustomTokens();
  // const customHyperlaneRoutes = useHyperlaneCustomRoutes();

  return useMemo(
    () => ({
      isFetching: false,
      data: [
        // ...(backendTokens.data ?? []),
        // ...(customTokenLists.data ?? []),
        // ...(customHyperlaneRoutes?.tokens ?? []),
        // ...customTokens,
        ...mockTokens, // 添加模拟代币数据
      ],
    }),
    [
      // backendTokens.isFetching,
      // backendTokens.data,
      // customTokenLists.isFetching,
      // customTokenLists.data,
      // customHyperlaneRoutes?.tokens,
      // customTokens,
    ]
  );
}
