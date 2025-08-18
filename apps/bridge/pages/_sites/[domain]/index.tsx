import { AnimatePresence } from "framer-motion";
import type { GetStaticPropsContext } from "next";
import { useState } from "react";

import { bridgeControllerGetBridgeConfigByDomainV4 } from "@/codegen";
import { PasswordRequiredDto } from "@/codegen/model";
import { Layout } from "@/components/Layout";
import { PageTransition } from "@/components/PageTransition";
import { Providers } from "@/components/Providers";
import { Analytics } from "@/components/analytics";
import { Bridge } from "@/components/bridge";
import { Head } from "@/components/head";
import { PasswordProtected } from "@/components/password";
import { InjectedState, InjectedStoreProvider } from "@/state/injected";
import { isPasswordRequiredDto } from "@/utils/guards";
import { createInjectedState } from "@/utils/injected-state/create-injected-state";

export const getStaticProps = async (context: GetStaticPropsContext) => {
  let domain = context.params!.domain as string;

  if (process.env["NODE_ENV"] === "development") {
    // change this to load different apps
    domain = "usdc.superbridge.app";
  }

  // 模拟的默认配置数据
  const mockConfig = {
    id: "test-bridge",
    name: "Test Bridge",
    isPaid: false,
    deletedAt: null,
    tokensId: null,
    initialFromChainId: 1,
    initialToChainId: 56,
    supportsOnRamp: false,
    chains: [
      {
        id: 1,
        name: "Ethereum",
        nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
        rpcUrls: {
          default: {
            http: ["https://eth.merkle.io/"],
          },
        },
        testnet: false,
        solana: false,
      },
      {
        id: 56,
        name: "BSC",
        nativeCurrency: { name: "BNB", symbol: "BNB", decimals: 18 },
        rpcUrls: {
          default: {
            http: ["https://bsc-dataseed.binance.org/"],
          },
        },
        testnet: false,
        solana: false,
      },
      {
        id: 101,
        name: "Solana",
        nativeCurrency: { name: "SOL", symbol: "SOL", decimals: 9 },
        rpcUrls: {
          default: {
            http: ["https://solscan.io"],
          },
        },
        testnet: false,
        solana: true,
      },
    ],
    deployments: [],
    acrossDomains: [],
    cctpDomains: [],
    lzDomains: [],
    ccipDomains: [],
    hyperlaneMailboxes: [],
    opInteropDomains: [],
    ecoDomains: [],
    relayDomains: [],
    signetHosts: [],
    signetChildren: [],
    highlightedTokens: [],
    banner: null,
    theme: null,
    defaultRoute: null,
    links: [],
    metadata: { gId: "", postHogKey: "", postHogHost: "", sentryDsn: "" },
    tos: null,
  };

  try {
    const config = await bridgeControllerGetBridgeConfigByDomainV4({
      host: domain,
    });

    // 检查 config 和 config.data 是否存在
    if (!config || !config.data) {
      console.error(
        "Config or config.data is null/undefined for domain:",
        domain
      );
      throw new Error("Invalid request - no config data");
    }

    return {
      props: isPasswordRequiredDto(config.data)
        ? { ...config.data, host: domain, url: "url.href" }
        : createInjectedState({
            dto: config.data,
            host: domain,
            url: "url.href",
          }),
    };
  } catch (e) {
    console.error("Error fetching bridge config for domain:", domain, e);
    // 请求失败时使用模拟配置数据
    return {
      props: createInjectedState({
        dto: mockConfig,
        host: domain,
        url: "url.href",
      }),
    };
  }
};

export const getStaticPaths = () => ({
  paths: [], // Let fallback handle on-demand builds
  fallback: "blocking", // First request will SSR, then it's cached
});

export default function IndexRoot(
  props: InjectedState | (PasswordRequiredDto & { host: string; url: string })
) {
  const [bridgeConfig, setBridgeConfig] = useState<InjectedState | null>(
    props as InjectedState
  );

  if (!bridgeConfig) {
    if (isPasswordRequiredDto(props)) {
      return (
        <PasswordProtected
          setConfig={(config) => {
            setBridgeConfig(
              createInjectedState({
                dto: config,
                host: props.host,
                url: props.url,
              })
            );
          }}
          host={props.host}
        />
      );
    }

    return null;
  }

  return (
    <InjectedStoreProvider initialValues={bridgeConfig}>
      <Providers>
        <Head />
        <Layout>
          <Index />
        </Layout>
        <Analytics />
      </Providers>
    </InjectedStoreProvider>
  );
}

function Index() {
  return (
    <PageTransition key={"index page transition"}>
      <AnimatePresence mode="sync">
        <PageTransition key={"bridge page transition"}>
          <Bridge key={"bridge"} />
        </PageTransition>
      </AnimatePresence>
    </PageTransition>
  );
}
