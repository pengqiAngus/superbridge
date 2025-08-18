import React from "react";
import { useAccount } from "wagmi";

import { useBridgeRoutesOnchain } from "@/hooks/routes/use-bridge-routes-onchain";
import { useSelectedToken } from "@/hooks/tokens/use-token";
import { useFromChain, useToChain } from "@/hooks/use-chain";
import { useWeiAmount } from "@/hooks/use-wei-amount";
import { isRouteQuote } from "@/utils/guards";

// 链上路由查询演示组件
export const OnchainRouteDemo: React.FC = () => {
  const account = useAccount();
  const from = useFromChain();
  const to = useToChain();
  const fromToken = useSelectedToken();
  const weiAmount = useWeiAmount();

  // 使用混合路由查询（优先链上）
  const routes = useBridgeRoutesOnchain();

  if (!account.address) {
    return (
      <div className="p-4 border rounded-lg bg-yellow-50">
        <h3 className="text-lg font-semibold mb-2">链上路由查询演示</h3>
        <p className="text-gray-600">请先连接钱包</p>
      </div>
    );
  }

  return (
    <div className="p-4 border rounded-lg bg-blue-50">
      <h3 className="text-lg font-semibold mb-4">链上路由查询演示</h3>

      {/* 基本信息 */}
      <div className="mb-4 space-y-2">
        <div className="flex justify-between">
          <span className="font-medium">数据来源:</span>
          <span
            className={`px-2 py-1 rounded text-sm ${
              routes.source === "onchain"
                ? "bg-green-100 text-green-800"
                : "bg-blue-100 text-blue-800"
            }`}
          >
            {routes.source === "onchain" ? "链上查询" : "后端 API"}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="font-medium">源链:</span>
          <span>{from?.name || "未选择"}</span>
        </div>

        <div className="flex justify-between">
          <span className="font-medium">目标链:</span>
          <span>{to?.name || "未选择"}</span>
        </div>

        <div className="flex justify-between">
          <span className="font-medium">代币:</span>
          <span>{fromToken?.symbol || "未选择"}</span>
        </div>

        <div className="flex justify-between">
          <span className="font-medium">金额:</span>
          <span>{weiAmount ? `${weiAmount.toString()} wei` : "未输入"}</span>
        </div>
      </div>

      {/* 加载状态 */}
      {routes.isLoading && (
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">查询路由中...</p>
        </div>
      )}

      {/* 路由结果 */}
      {routes.data && (
        <div className="space-y-3">
          <h4 className="font-semibold text-gray-800">可用路由:</h4>

          {routes.data.results?.map((route, index) => (
            <div key={index} className="border rounded-lg p-3 bg-white">
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium text-blue-600">{route.id}</span>
                <span
                  className={`px-2 py-1 rounded text-xs ${
                    isRouteQuote(route.result)
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {isRouteQuote(route.result) ? "可用" : "不可用"}
                </span>
              </div>

              {isRouteQuote(route.result) ? (
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>网络费用:</span>
                    <span>
                      {route.result.totalNetworkFee.amount}{" "}
                      {route.result.totalNetworkFee.token.symbol}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span>桥接费用:</span>
                    <span>
                      {route.result.bridgeFee.amount}{" "}
                      {route.result.bridgeFee.token.symbol}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span>预估时间:</span>
                    <span>{route.result.estimatedTime} 秒</span>
                  </div>

                  <div className="flex justify-between">
                    <span>接收金额:</span>
                    <span>
                      {route.result.receiveAmount}{" "}
                      {route.result.receiveToken.symbol}
                    </span>
                  </div>

                  <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                    <div className="font-medium mb-1">交易数据:</div>
                    <div className="break-all">
                      <div>
                        <strong>目标地址:</strong>{" "}
                        {route.result.initiatingTransaction.to}
                      </div>
                      <div>
                        <strong>Gas 限制:</strong>{" "}
                        {route.result.initiatingTransaction.gasLimit}
                      </div>
                      <div>
                        <strong>Value:</strong>{" "}
                        {route.result.initiatingTransaction.value}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-red-600 text-sm">
                  错误: {route.result.error}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 无数据状态 */}
      {!routes.isLoading && !routes.data && (
        <div className="text-center py-4 text-gray-500">
          <p>暂无可用路由</p>
          <p className="text-sm mt-1">请选择源链、目标链和代币</p>
        </div>
      )}

      {/* 功能说明 */}
      <div className="mt-4 p-3 bg-gray-100 rounded text-sm">
        <h5 className="font-medium mb-2">功能说明:</h5>
        <ul className="space-y-1 text-gray-600">
          <li>• 优先使用链上查询 Optimism 桥接路径</li>
          <li>• 自动计算 Gas 费用和预估时间</li>
          <li>• 支持 ETH 和 ERC20 代币桥接</li>
          <li>• 其他协议仍使用后端 API</li>
          <li>• 实时检查桥接状态（是否暂停）</li>
        </ul>
      </div>
    </div>
  );
};
