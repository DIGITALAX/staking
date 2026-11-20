import {
  useAccount,
  useBalance,
  useReadContract,
  useSwitchChain,
} from "wagmi";
import useWriteContract from "./useGuardedWriteContract";
import { isAddress, parseEther } from "viem";
import { ABIS } from "@/app/abis";
import { MATROID_ADDRESSES, MATROID_CHAIN_ID } from "@/app/lib/constants";
import useTx from "./useTx";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

export const useSponsor = () => {
  const { address, chainId } = useAccount();
  const { switchChainAsync } = useSwitchChain();
  const { writeContractAsync, isPending: isWriting } = useWriteContract();
  const { track } = useTx();

  const vaultAddress = MATROID_ADDRESSES.sponsorVault;
  const isVaultReady = isAddress(vaultAddress) && vaultAddress !== ZERO_ADDRESS;

  const commonRead = {
    address: vaultAddress as `0x${string}`,
    chainId: MATROID_CHAIN_ID,
    abi: ABIS.MatroidSponsorVault,
  } as const;

  const { data: totalPoints } = useReadContract({
    ...commonRead,
    functionName: "totalPoints",
    query: { enabled: isVaultReady },
  });

  const { data: points } = useReadContract({
    ...commonRead,
    functionName: "points",
    args: address ? [address] : undefined,
    query: { enabled: isVaultReady && Boolean(address) },
  });

  const { data: pending, refetch: refetchPending } = useReadContract({
    ...commonRead,
    functionName: "pending",
    args: address ? [address] : undefined,
    query: { enabled: isVaultReady && Boolean(address) },
  });

  const { data: ethBalance } = useBalance({
    address,
    chainId: MATROID_CHAIN_ID,
    query: { enabled: Boolean(address) },
  });

  const { data: gasPoolAddress } = useReadContract({
    ...commonRead,
    functionName: "gasPool",
    query: { enabled: isVaultReady },
  });

  const { data: poolBalance } = useBalance({
    address: gasPoolAddress as `0x${string}` | undefined,
    chainId: MATROID_CHAIN_ID,
    query: { enabled: Boolean(gasPoolAddress) },
  });

  const ensureChain = async () => {
    if (chainId === MATROID_CHAIN_ID) return;
    await switchChainAsync({ chainId: MATROID_CHAIN_ID });
  };

  const deposit = async (amount: string) => {
    if (!isVaultReady) return;
    await track(
      "deposit",
      async () => {
        await ensureChain();
        return await writeContractAsync({
          address: vaultAddress as `0x${string}`,
          chainId: MATROID_CHAIN_ID,
          abi: ABIS.MatroidSponsorVault,
          functionName: "deposit",
          value: parseEther(amount),
        });
      },
      MATROID_CHAIN_ID,
    );
    refetchPending();
  };

  const claim = async () => {
    if (!isVaultReady) return;
    await track(
      "claim",
      async () => {
        await ensureChain();
        return await writeContractAsync({
          address: vaultAddress as `0x${string}`,
          chainId: MATROID_CHAIN_ID,
          abi: ABIS.MatroidSponsorVault,
          functionName: "claim",
        });
      },
      MATROID_CHAIN_ID,
    );
    refetchPending();
  };

  return {
    vaultAddress,
    totalPoints: totalPoints as bigint | undefined,
    points: points as bigint | undefined,
    pending: pending as bigint | undefined,
    ethBalance: ethBalance?.value,
    poolBalance: poolBalance?.value,
    gasPoolAddress: gasPoolAddress as `0x${string}` | undefined,
    deposit,
    claim,
    refetchPending,
    isWriting,
  };
};
