import { useQuery } from "@tanstack/react-query";
import { Address, encodeFunctionData, parseAbi, zeroAddress } from "viem";
import { useReadContract, useReadContracts } from "wagmi";

import { L1StandardBridgeAbi } from "@/abis/L1StandardBridge";
import { L2StandardBridgeAbi } from "@/abis/L2StandardBridge";
import { OptimismPortalAbi } from "@/abis/OptimismPortal";
import { RouteProvider } from "@/codegen/model";
import { useDeployment } from "@/hooks/deployments/use-deployment";
import { useEstimateFeesPerGas } from "@/hooks/gas/use-estimate-fees-per-gas";
import { useFromChain, useToChain } from "@/hooks/use-chain";
import { useWeiAmount } from "@/hooks/use-wei-amount";

import { useRecipient, useSender } from "../recipient/use-recipient";
import { useDestinationToken, useSelectedToken } from "../tokens/use-token";

// Optimism 桥接路径查询 Hook
export const useOptimismBridgeRoutes = () => {
  const from = useFromChain();
  const to = useToChain();
  const deployment = useDeployment();
  const fromToken = useSelectedToken();
  const toToken = useDestinationToken();
  const weiAmount = useWeiAmount();
  const recipient = useRecipient();
  const sender = useSender();

  // Gas 价格估算
  const fromGasPrice = useEstimateFeesPerGas(from);
  const toGasPrice = useEstimateFeesPerGas(to);

  // 检查是否为 Optimism 相关链
  const isOptimismRoute = true;
  // 获取合约地址
  const optimismAddresses = deployment?.contractAddresses;
  const l1StandardBridge = optimismAddresses?.l1StandardBridge as Address;
  const l2StandardBridge = optimismAddresses?.l2?.L2StandardBridge as Address;
  const optimismPortal = optimismAddresses?.optimismPortal as Address;

  // 查询 Optimism Portal 是否暂停
  const isPaused = useReadContract({
    address: optimismPortal,
    abi: OptimismPortalAbi,
    functionName: "paused",
    chainId: deployment?.l1ChainId,
    query: {
      enabled: !!optimismPortal && !!deployment?.l1ChainId,
    },
  });

  // 查询 L2 Bridge 的 L1 Bridge 地址
  const l1BridgeFromL2 = useReadContract({
    address: l2StandardBridge,
    abi: L2StandardBridgeAbi,
    functionName: "OTHER_BRIDGE",
    chainId: deployment?.l2ChainId,
    query: {
      enabled: !!l2StandardBridge && !!deployment?.l2ChainId,
    },
  });

  // 查询代币信息
  const tokenInfo = useReadContracts({
    contracts: [
      {
        address: fromToken?.address as Address,
        abi: parseAbi([
          "function name() view returns (string)",
          "function symbol() view returns (string)",
          "function decimals() view returns (uint8)",
        ]),
        chainId: from?.id,
        functionName: "name",
      },
      {
        address: fromToken?.address as Address,
        abi: parseAbi([
          "function name() view returns (string)",
          "function symbol() view returns (string)",
          "function decimals() view returns (uint8)",
        ]),
        chainId: from?.id,
        functionName: "symbol",
      },
      {
        address: fromToken?.address as Address,
        abi: parseAbi([
          "function name() view returns (string)",
          "function symbol() view returns (string)",
          "function decimals() view returns (uint8)",
        ]),
        chainId: from?.id,
        functionName: "decimals",
      },
    ],
    query: {
      enabled: !!fromToken?.address && !!from?.id,
    },
  });

  // 主查询逻辑
  const routes = useQuery({
    queryKey: [
      "useOptimismBridgeRoutes",
      from?.id,
      to?.id,
      fromToken?.address,
      toToken?.address,
      weiAmount?.toString(),
      recipient,
      sender,
      isPaused.data,
      fromGasPrice.data,
      toGasPrice.data,
    ],
    queryFn: async () => {
      if (
        !isOptimismRoute ||
        !from ||
        !to ||
        !fromToken ||
        !toToken ||
        !weiAmount
      ) {
        return null;
      }

      // 检查是否暂停
      if (isPaused.data) {
        return {
          results: [
            {
              id: RouteProvider.OptimismDeposit,
              result: {
                error: "Bridge is paused",
                code: "BRIDGE_PAUSED",
              },
            },
          ],
        };
      }

      // 计算 Gas 限制
      const baseGasLimit = 100_000n;
      const gasLimit = baseGasLimit.toString();

      // 计算费用
      const fromGasPriceWei =
        fromGasPrice.data?.gasPrice ||
        fromGasPrice.data?.maxFeePerGas ||
        20_000_000_000n; // 20 gwei
      const estimatedGasCost = baseGasLimit * fromGasPriceWei;

      // 构建交易数据
      let transactionData: string;
      let targetAddress: Address;
      let value: string;

      if (true) {
        if (true) {
          // ETH 存款
          transactionData = encodeFunctionData({
            abi: L1StandardBridgeAbi,
            functionName: "depositETHTo",
            args: [
              recipient ||
                sender ||
                "0x0000000000000000000000000000000000000000",
              100_000, // minGasLimit
              "0x", // extraData
            ],
          });
          targetAddress = l1StandardBridge;
          value = weiAmount.toString();
        } else {
          // ERC20 存款
          transactionData = encodeFunctionData({
            abi: L1StandardBridgeAbi,
            functionName: "depositERC20To",
            args: [
              fromToken.address as Address,
              toToken.address as Address,
              recipient ||
                sender ||
                "0x0000000000000000000000000000000000000000",
              weiAmount,
              200_000, // minGasLimit
              "0x", // extraData
            ],
          });
          targetAddress = l1StandardBridge;
          value = "0";
        }
      } else {
        // 提款
        if (true) {
          transactionData = encodeFunctionData({
            abi: L2StandardBridgeAbi,
            functionName: "withdrawTo",
            args: [
              recipient ||
                sender ||
                "0x0000000000000000000000000000000000000000",
              weiAmount,
              100_000, // minGasLimit
              "0x", // extraData
            ],
          });
          targetAddress = l2StandardBridge;
          value = weiAmount.toString();
        } else {
          transactionData = encodeFunctionData({
            abi: L2StandardBridgeAbi,
            functionName: "bridgeERC20To",
            args: [
              fromToken.address as Address,
              toToken.address as Address,
              recipient ||
                sender ||
                "0x0000000000000000000000000000000000000000",
              weiAmount,
              200_000, // minGasLimit
              "0x", // extraData
            ],
          });
          targetAddress = l2StandardBridge;
          value = "0";
        }
      }

      // 构建路由结果
      const routeId = RouteProvider.OptimismDeposit;

      return {
        results: [
          {
            id: routeId,
            result: {
              // 交易信息
              initiatingTransaction: {
                chainId: from.id.toString(),
                to: targetAddress,
                data: transactionData,
                value: value,
                gasLimit: gasLimit,
              },
              type: "Optimism",
              // 费用信息
              totalNetworkFee: {
                amount: estimatedGasCost.toString(),
                token: {
                  symbol: "ETH",
                  decimals: 18,
                  address: zeroAddress,
                },
              },
              bridgeFee: {
                amount: "0", // Optimism 桥接免费
                token: {
                  symbol: "ETH",
                  decimals: 18,
                  address: zeroAddress,
                },
              },

              // 时间预估
              estimatedTime: 300, // 存款5分钟，提款7天

              // 接收信息
              receiveAmount: weiAmount.toString(),
              receiveToken: {
                symbol: toToken.symbol || "Unknown",
                decimals: toToken.decimals || 18,
                address: toToken.address,
              },

              // 步骤信息
              steps: [
                {
                  type: "transaction",
                  chainId: from.id.toString(),
                  estimatedGasLimit: gasLimit,
                  duration: 0,
                },
                {
                  type: "wait",
                  chainId: to.id.toString(),
                  duration: 300,
                },
              ],
            },
          },
        ],

        // 请求信息
        request: {
          fromChainId: from.id.toString(),
          toChainId: to.id.toString(),
          fromTokenAddress: fromToken.address,
          toTokenAddress: toToken.address,
          amount: weiAmount.toString(),
          recipient:
            recipient || sender || "0x0000000000000000000000000000000000000000",
          sender: sender || "0x0000000000000000000000000000000000000000",
        },
      };
    },
    enabled:
      !!isOptimismRoute &&
      !!from &&
      !!to &&
      !!fromToken &&
      !!toToken &&
      !!weiAmount,
  });
  console.log(1111, routes);
  return {
    isLoading: routes.isFetching,
    data: routes.data,
    refetch: routes.refetch,
    isOptimismRoute,
  };
};
