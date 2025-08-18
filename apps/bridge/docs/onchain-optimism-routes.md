# Optimism 链上桥接路径查询

本文档介绍如何使用链上查询功能来获取 Optimism 桥接路径，无需依赖后端 API。

## 功能概述

`useOptimismBridgeRoutes` Hook 提供了直接通过智能合约查询 Optimism 桥接路径的能力，包括：

- ✅ 自动检测 Optimism 相关链（L1 ↔ L2）
- ✅ 实时查询桥接状态（是否暂停）
- ✅ 计算 Gas 费用和预估时间
- ✅ 支持 ETH 和 ERC20 代币桥接
- ✅ 生成完整的交易数据
- ✅ 与现有系统无缝集成

## 核心文件

### 1. `use-optimism-bridge-routes.ts`
主要的链上查询 Hook，负责：
- 查询 Optimism Portal 状态
- 获取合约地址和配置
- 计算费用和时间
- 生成交易数据

### 2. `use-bridge-routes-onchain.ts`
混合路由查询 Hook，提供：
- 优先使用链上查询（Optimism）
- 其他协议回退到后端 API
- 统一的数据接口

### 3. `onchain-route-demo.tsx`
演示组件，展示：
- 如何使用新的 Hook
- 数据来源标识
- 路由结果展示

## 使用方法

### 基础用法

```typescript
import { useOptimismBridgeRoutes } from "@/hooks/routes/use-optimism-bridge-routes";

const MyComponent = () => {
  const routes = useOptimismBridgeRoutes();
  
  if (routes.isLoading) {
    return <div>查询中...</div>;
  }
  
  if (routes.data) {
    return (
      <div>
        <h3>Optimism 路由结果</h3>
        {routes.data.results.map((route, index) => (
          <div key={index}>
            <p>路由: {route.id}</p>
            <p>费用: {route.result.totalNetworkFee.amount}</p>
            <p>时间: {route.result.estimatedTime}秒</p>
          </div>
        ))}
      </div>
    );
  }
  
  return <div>无可用路由</div>;
};
```

### 混合查询（推荐）

```typescript
import { useBridgeRoutesOnchain } from "@/hooks/routes/use-bridge-routes-onchain";

const MyComponent = () => {
  const routes = useBridgeRoutesOnchain();
  
  return (
    <div>
      <p>数据来源: {routes.source}</p>
      {/* 其他逻辑 */}
    </div>
  );
};
```

## 支持的路由类型

### 存款 (L1 → L2)
- **ETH 存款**: 使用 `depositETHTo` 函数
- **ERC20 存款**: 使用 `depositERC20To` 函数
- **预估时间**: 约 5 分钟
- **费用**: 仅 Gas 费用，无桥接费用

### 提款 (L2 → L1)
- **ETH 提款**: 使用 `withdrawTo` 函数
- **ERC20 提款**: 使用 `bridgeERC20To` 函数
- **预估时间**: 约 7 天（挑战期）
- **费用**: 仅 Gas 费用，无桥接费用

## 技术实现细节

### 合约交互

```typescript
// 查询桥接状态
const isPaused = useReadContract({
  address: optimismPortal,
  abi: OptimismPortalAbi,
  functionName: "paused",
  chainId: deployment?.l1ChainId,
});

// 查询 L2 Bridge 地址
const l1BridgeFromL2 = useReadContract({
  address: l2StandardBridge,
  abi: L2StandardBridgeAbi,
  functionName: "OTHER_BRIDGE",
  chainId: deployment?.l2ChainId,
});
```

### Gas 计算

```typescript
// 基础 Gas 限制
const baseGasLimit = isNativeToken ? 100_000n : 200_000n;

// 费用计算
const fromGasPriceWei = fromGasPrice.data?.gasPrice || 20_000_000_000n; // 20 gwei
const estimatedGasCost = baseGasLimit * fromGasPriceWei;
```

### 交易数据生成

```typescript
// ETH 存款交易
const transactionData = encodeFunctionData({
  abi: L1StandardBridgeAbi,
  functionName: "depositETHTo",
  args: [
    recipient,
    100_000, // minGasLimit
    "0x", // extraData
  ],
});
```

## 配置要求

### 必需的合约地址

```typescript
interface OptimismContractAddresses {
  l1StandardBridge: string;    // L1 标准桥接合约
  l2StandardBridge: string;    // L2 标准桥接合约
  optimismPortal: string;      // Optimism Portal 合约
}
```

### 支持的链

- **L1**: Ethereum Mainnet
- **L2**: Optimism, Base, Zora, PGN, Kroma 等 OP Stack 链

## 错误处理

### 常见错误类型

```typescript
// 桥接暂停
{
  error: "Bridge is paused",
  code: "BRIDGE_PAUSED"
}

// 无效路由
{
  error: "Invalid route for Optimism bridge",
  code: "INVALID_ROUTE"
}
```

### 错误处理示例

```typescript
const routes = useOptimismBridgeRoutes();

if (routes.data?.results?.[0]?.result?.error) {
  const error = routes.data.results[0].result;
  console.error(`桥接错误: ${error.error} (${error.code})`);
}
```

## 性能优化

### 查询优化

1. **条件查询**: 只在 Optimism 相关链上启用
2. **缓存策略**: 使用 React Query 缓存结果
3. **防抖处理**: 金额输入防抖 300ms
4. **并行查询**: 同时查询多个合约状态

### 用户体验

1. **加载状态**: 显示查询进度
2. **错误提示**: 友好的错误信息
3. **数据来源**: 明确标识数据来源
4. **实时更新**: 自动刷新状态

## 集成建议

### 渐进式集成

1. **测试环境**: 先在测试网验证功能
2. **A/B 测试**: 对比链上查询和 API 查询
3. **监控指标**: 跟踪查询成功率和性能
4. **用户反馈**: 收集用户体验反馈

### 回退策略

```typescript
// 链上查询失败时自动回退到 API
if (!onchainRoutes.data && !onchainRoutes.isLoading) {
  // 使用 API 查询
  return apiRoutes;
}
```

## 注意事项

### 限制

- 仅支持 Optimism 相关链
- 需要正确的合约地址配置
- Gas 价格可能不准确（使用估算值）
- 时间预估为固定值

### 安全考虑

- 验证合约地址的正确性
- 检查桥接状态（是否暂停）
- 验证交易参数的完整性
- 处理网络错误和超时

## 未来扩展

### 计划功能

- [ ] 支持更多 OP Stack 链
- [ ] 动态 Gas 价格查询
- [ ] 实时时间预估
- [ ] 批量路由查询
- [ ] 历史路由缓存

### 其他协议

- [ ] Arbitrum 链上查询
- [ ] Polygon 链上查询
- [ ] 其他 L2 解决方案

## 总结

链上查询 Optimism 桥接路径提供了更好的去中心化体验，减少了对外部 API 的依赖。通过混合查询策略，既保证了功能的完整性，又提供了更好的性能和可靠性。

建议在测试环境充分验证后，逐步在生产环境中使用此功能。
