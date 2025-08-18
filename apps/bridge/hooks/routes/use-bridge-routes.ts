import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { useDebounce } from "use-debounce";

import { ChainDto } from "@/codegen/model";
import * as defaultAddresses from "@/constants/default-addresses";
import { useConfigState } from "@/state/config";
import { useHyperlaneState } from "@/state/hyperlane";
import { useSettingsState } from "@/state/settings";

import { useArbitrumDepositGasPrice } from "../arbitrum/use-arbitrum-gas-costs";
import { useRecipient, useSender } from "../recipient/use-recipient";
import { useDestinationToken, useSelectedToken } from "../tokens/use-token";
import { useFromChain, useToChain } from "../use-chain";
import { useGraffiti } from "../use-graffiti";
import { useHasSlippageSetting } from "../use-has-slippage-setting";
import { useHost } from "../use-metadata";
import { useWeiAmount } from "../use-wei-amount";
import { useSvmAddress } from "../wallets/use-svm-address";

const useDefaultAddress = (chain: ChainDto | null) => {
  if (!chain) return "";
  if (chain.solana) return defaultAddresses.svm;
  return defaultAddresses.evm;
};

const useSenderAddress = () => {
  const sender = useSender();
  const defaultSender = useDefaultAddress(useFromChain());

  return sender || defaultSender;
};

const useRecipientAddress = () => {
  const recipient = useRecipient();
  const defaultRecipient = useDefaultAddress(useToChain());

  return recipient || defaultRecipient;
};

export const useBridgeRoutes = () => {
  const from = useFromChain();
  const to = useToChain();
  const solanaAccount = useSvmAddress();
  const host = useHost();
  const router = useRouter();

  const recipient = useRecipientAddress();
  const sender = useSenderAddress();

  const fromToken = useSelectedToken();
  const toToken = useDestinationToken();
  const forceViaL1 = useConfigState.useForceViaL1();
  const hyperlaneCustomRoutesId = useHyperlaneState.useCustomRoutesId();
  const hasSlippageSetting = useHasSlippageSetting();
  const slippage = useSettingsState.useSlippage();
  const arbitrumFromGasPrice = useArbitrumDepositGasPrice(from);
  const arbitrumToGasPrice = useArbitrumDepositGasPrice(to);

  const fromTokenAddress = fromToken?.address;
  const toTokenAddress = toToken?.address;
  const fromTokenDecimals = fromToken?.decimals;
  const toTokenDecimals = toToken?.decimals;
  const toTokenIsSpl2022 = toToken?.isSpl2022;
  const fromTokenIsSpl2022 = fromToken?.isSpl2022;
  const graffiti = useGraffiti();

  const [weiAmount] = useDebounce(useWeiAmount(), 300);

  const routes = useQuery({
    queryKey: [
      "useBridgeRoutes",
      weiAmount.toString(),
      from?.id.toString() ?? "",
      to?.id.toString() ?? "",
      fromTokenAddress ?? "",
      toTokenAddress ?? "",
      fromTokenDecimals,
      toTokenDecimals,
      fromTokenIsSpl2022,
      toTokenIsSpl2022,
      recipient,
      sender,
      arbitrumFromGasPrice.toString(),
      arbitrumToGasPrice.toString(),
      graffiti,
      forceViaL1,
      solanaAccount,
      host,
      hyperlaneCustomRoutesId,
      router.query.hyperlaneWarpRoutes,
      hasSlippageSetting ? slippage : undefined,
      fromToken?.hyperlane?.router,
      toToken?.hyperlane?.router,

      fromToken?.opBridgedUsdc?.adapter,
      fromToken?.sky?.bridge,
    ],
    queryFn: () => {
      if (!weiAmount || !from || !to || !fromTokenAddress || !toTokenAddress) {
        return null;
      }

      // 直接返回模拟的后端接口数据格式
      return Promise.resolve({
        request: {
          id: {
            tokensId: "895f6697-9cef-41d6-96ee-f3d9926f7a02",
          },
          fromTokenAddress:
            from?.id === 1
              ? "0xfb072b42907dA2Bf7A8E8cB5dCAa790D45Fd81a8"
              : from?.id === 56
                ? "0x0A73d885CdD66adF69c6D64c0609e55C527dB2BE"
                : fromTokenAddress,
          fromChainId: from?.id.toString() ?? "",
          toChainId: to?.id.toString() ?? "",
          sender: sender,
          recipient: recipient,
          amount: weiAmount.toString(),
          graffiti: graffiti || "superbridge",
          forceViaL1: forceViaL1 || false,
          slippage: hasSlippageSetting ? slippage : 1,
          multichainTokens: [],
        },
        results: [
          {
            id: "Across",
            result: {
              type: "SlippageExceeded",
            },
          },
          {
            id: "Relay",
            result: {
              type: "SlippageExceeded",
            },
          },
          {
            id: "Stargate",
            result: {
              tokenApproval: {
                amount: weiAmount.toString(),
                contractAddress: "0x7678dfc2406ac2d60f174813e8a79f2b69861455",
                tokenAddress:
                  from?.id === 1
                    ? "0xfb072b42907dA2Bf7A8E8cB5dCAa790D45Fd81a8"
                    : from?.id === 56
                      ? "0x0A73d885CdD66adF69c6D64c0609e55C527dB2BE"
                      : fromTokenAddress,
              },
              initiatingTransaction: {
                to: "0x7678dfc2406ac2d60f174813e8a79f2b69861455",
                data: "0xa93084ab00000000000000000000000000000000000000000000000000000000000f424000000000000000000000000000000000000000000000000000000000000f404c000000000000000000000000933597a323eb81cae705c5bc29985172fd5a3973000000000000000000000000dac17f958d2ee523a2206206994597c13d831ec70000000000000000000000000000000000000000000000000000000068a39022000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000014000000000000000000000000000000000000000000000000000000000000003c0000000000000000000000000933597a323eb81cae705c5bc29985172fd5a3973000000000000000000000000000000000000000000000000000015d0875932b8000000000000000000000000000000000000000000000000000000000000006000000000000000000000000000000000000000000000000000000000000001efc7c7f5b30000000000000000000000000000000000000000000000000000000000000080000000000000000000000000000000000000000000000000000015d0875932b80000000000000000000000000000000000000000000000000000000000000000000000000000000000000000e39c0a73896c3cff4aab7e395b02cc90e42779d20000000000000000000000000000000000000000000000000000000000007596000000000000000000000000e39c0A73896c3Cff4aaB7E395b02CC90e42779d200000000000000000000000000000000000000000000000000000000000f404c00000000000000000000000000000000000000000000000000000000000f3a7000000000000000000000000000000000000000000000000000000000000000e000000000000000000000000000000000000000000000000000000000000001200000000000000000000000000000000000000000000000000000000000000140000000000000000000000000000000000000000000000000000000000000001600030100110100000000000000000000000000030d4000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000007375706572627269646765000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000419531b989eb169a4303915271e9e44a620e7ea9d934130afeed78fda5c6b0683d52851a0500481c3ac8d725b889480e0e9a4570be2953e19c0e838f10c17cdec21c00000000000000000000000000000000000000000000000000000000000000",
                value: "23985368150712",
                chainId: from?.id.toString() ?? "",
              },
              fees: [
                {
                  amount: "23985368150712",
                  exclusive: true,
                  name: "Relayer gas",
                  token: {
                    address: "0x0000000000000000000000000000000000000000",
                    decimals: 18,
                    name: "Ether",
                    symbol: "ETH",
                    coinGeckoId: "ethereum",
                    chainId: from?.id ?? 1,
                    logoURI:
                      "https://djvebdd83rbuw.cloudfront.net/tokens/eth.png",
                    bridges: [1, 56], // 只支持 Ethereum 和 BSC
                    usd: 4262.89,
                  },
                  group: {
                    provider: "Lz",
                  },
                },
                {
                  amount: "1500",
                  exclusive: false,
                  name: "protocol fee",
                  token: {
                    address:
                      from?.id === 1
                        ? "0xfb072b42907dA2Bf7A8E8cB5dCAa790D45Fd81a8"
                        : from?.id === 56
                          ? "0x0A73d885CdD66adF69c6D64c0609e55C527dB2BE"
                          : fromTokenAddress,
                    decimals: fromTokenDecimals ?? 6,
                    name: fromToken?.name ?? "USDT",
                    symbol: fromToken?.symbol ?? "USDT",
                    chainId: from?.id ?? 1,
                    logoURI:
                      fromToken?.logoURI ??
                      "https://raw.githubusercontent.com/hyperlane-xyz/hyperlane-registry/refs/heads/main/deployments/warp_routes/USDT/logo.svg",
                    bridges: [1, 56], // 只支持 Ethereum 和 BSC
                    usd: 1.001,
                  },
                  group: {
                    provider: "Stargate",
                  },
                },
                {
                  name: "Service fee",
                  amount: "500",
                  exclusive: false,
                  group: {
                    superbridge: true,
                  },
                  token: {
                    address:
                      from?.id === 1
                        ? "0xfb072b42907dA2Bf7A8E8cB5dCAa790D45Fd81a8"
                        : from?.id === 56
                          ? "0x0A73d885CdD66adF69c6D64c0609e55C527dB2BE"
                          : fromTokenAddress,
                    decimals: fromTokenDecimals ?? 6,
                    name: fromToken?.name ?? "USDT",
                    symbol: fromToken?.symbol ?? "USDT",
                    chainId: from?.id ?? 1,
                    logoURI:
                      fromToken?.logoURI ??
                      "https://raw.githubusercontent.com/hyperlane-xyz/hyperlane-registry/refs/heads/main/deployments/warp_routes/USDT/logo.svg",
                    bridges: [1, 56], // 只支持 Ethereum 和 BSC
                    usd: 1.001,
                  },
                  bps: 5,
                },
              ],
              steps: [
                {
                  type: "Initiate",
                  chainId: from?.id.toString() ?? "",
                  estimatedGasLimit: 350000,
                },
                {
                  type: "Wait",
                  duration: 180000,
                },
                {
                  type: "Receive",
                  chainId: to?.id.toString() ?? "",
                },
              ],
              steps2: [
                {
                  action: "Initiate",
                  chainId: from?.id.toString() ?? "",
                  transactionType: "ready",
                  type: "transaction",
                },
                {
                  type: "wait",
                  waitType: "not-started",
                  expectedDuration: 180000,
                },
                {
                  action: "Finalise",
                  chainId: to?.id.toString() ?? "",
                  transactionType: "auto",
                  type: "transaction",
                },
              ],
              receive: "998000000000000000",
              receiveToken: {
                address:
                  to?.id === 1
                    ? "0xfb072b42907dA2Bf7A8E8cB5dCAa790D45Fd81a8"
                    : to?.id === 56
                      ? "0x0A73d885CdD66adF69c6D64c0609e55C527dB2BE"
                      : toTokenAddress,
                decimals: toTokenDecimals ?? 18,
                name: toToken?.name ?? "Tether USD",
                symbol: toToken?.symbol ?? "USDT",
                chainId: to?.id ?? 56,
                logoURI:
                  toToken?.logoURI ??
                  "https://djvebdd83rbuw.cloudfront.net/tokens/usdt.png",
                bridges: [1, 56], // 只支持 Ethereum 和 BSC
                usd: 1.001,
              },
            },
          },
        ],
      });
    },
    placeholderData: (previousData) =>
      !weiAmount || !from || !to || !fromTokenAddress || !toTokenAddress
        ? null
        : previousData,
    enabled:
      !!weiAmount && !!from && !!to && !!fromTokenAddress && !!toTokenAddress,
  });

  return {
    isLoading: routes.isFetching,
    data: routes.data ?? null,
    refetch: routes.refetch,
  };
};
