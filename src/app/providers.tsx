"use client";
import { createContext, SetStateAction, useEffect, useState } from "react";
import { WagmiProvider, createConfig, http } from "wagmi";
import { injected } from "wagmi/connectors";
import { ConnectKitProvider } from "connectkit";
import { mainnet, polygon, anvil, zksyncInMemoryNode } from "wagmi/chains";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { mainnet as lens, PublicClient } from "@lens-protocol/client";
import { FullScreenVideo, TxModal } from "./components/Modules/types/modals.types";
import { chains } from "@lens-chain/sdk/viem";
import { MonaStats } from "./components/Common/types/common.types";
import { ALCHEMY_RPC, IS_PRODUCTION, LENS_RPC } from "./lib/constants";
import useNotice from "./components/Modules/hooks/useNotice";

type StatsCache = {
  loaded: boolean;
  ethMona?: MonaStats;
  polyMona?: MonaStats;
  podeV1Address?: `0x${string}`;
};

const queryClient = new QueryClient();

export const ModalContext = createContext<
  | {
      lensClient: PublicClient | undefined;
      setFullScreenVideo: (e: SetStateAction<FullScreenVideo>) => void;
      fullScreenVideo: FullScreenVideo;
      statsCache: StatsCache;
      setStatsCache: (e: SetStateAction<StatsCache>) => void;
      txModal: TxModal;
      setTxModal: (e: SetStateAction<TxModal>) => void;
      noticeOpen: boolean;
      hideNotice: () => void;
    }
  | undefined
>(undefined);

const connectors = [injected({ target: "metaMask" })];

const alchemyKey = process.env.NEXT_PUBLIC_ALCHEMY_KEY;
const localChains = IS_PRODUCTION ? [] : [anvil, zksyncInMemoryNode];

export const config = createConfig({
  chains: [mainnet, polygon, chains.mainnet, chains.testnet, ...localChains],
  transports: {
    [mainnet.id]: alchemyKey
      ? http(`${ALCHEMY_RPC.eth}${alchemyKey}`)
      : http(),
    [polygon.id]: alchemyKey
      ? http(`${ALCHEMY_RPC.poly}${alchemyKey}`)
      : http(),
    [chains.mainnet.id]: http(LENS_RPC),
    [chains.testnet.id]: http(
      process.env.NEXT_PUBLIC_LENS_TESTNET_RPC_URL ||
        "https://rpc.testnet.lens.xyz",
    ),
    [anvil.id]: http("http://127.0.0.1:8545"),
    [zksyncInMemoryNode.id]: http(
      process.env.NEXT_PUBLIC_ZKSYNC_RPC_URL || "http://127.0.0.1:8011",
    ),
  },
  connectors,
  ssr: true,
});

export default function Providers({ children }: { children: React.ReactNode }) {
  const [lensClient, setLensClient] = useState<PublicClient | undefined>();

  const [fullScreenVideo, setFullScreenVideo] = useState<FullScreenVideo>({
    open: false,
    allVideos: [],
    index: 0,
    volume: 0.5,
  });
  const [statsCache, setStatsCache] = useState<StatsCache>({
    loaded: false,
  });
  const [txModal, setTxModal] = useState<TxModal>({
    open: false,
    status: "wallet",
  });
  const { noticeOpen, hideNotice } = useNotice();

  useEffect(() => {
    if (!lensClient) {
      setLensClient(
        PublicClient.create({
          environment: lens,
          storage: window.localStorage,
        }),
      );
    }
  }, []);

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <ConnectKitProvider>
          <ModalContext.Provider
            value={{
              lensClient,
              fullScreenVideo,
              setFullScreenVideo,
              statsCache,
              setStatsCache,
              txModal,
              setTxModal,
              noticeOpen,
              hideNotice,
            }}
          >
            {children}
          </ModalContext.Provider>
        </ConnectKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
