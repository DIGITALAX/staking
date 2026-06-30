import {
  useAccount,
  useBalance,
  useReadContract,
  useSwitchChain,
  useWriteContract,
} from "wagmi";
import { isAddress, parseEther } from "viem";
import { ABIS } from "@/app/abis";
import { MATROID_ADDRESSES, MATROID_CHAIN_ID } from "@/app/lib/constants";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

export const useSponsor = () => {
  const { address } = useAccount();
  const { switchChain } = useSwitchChain();
  const { writeContractAsync, isPending: isWriting } = useWriteContract();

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

  const ensureChain = async () => {
    if (!switchChain) return;
    await switchChain({ chainId: MATROID_CHAIN_ID });
  };

  const deposit = async (amount: string) => {
    if (!address || !isVaultReady) return;
    await ensureChain();
    await writeContractAsync({
      address: vaultAddress as `0x${string}`,
      chainId: MATROID_CHAIN_ID,
      abi: ABIS.MatroidSponsorVault,
      functionName: "deposit",
      value: parseEther(amount),
    });
    refetchPending();
  };

  const claim = async () => {
    if (!address || !isVaultReady) return;
    await ensureChain();
    await writeContractAsync({
      address: vaultAddress as `0x${string}`,
      chainId: MATROID_CHAIN_ID,
      abi: ABIS.MatroidSponsorVault,
      functionName: "claim",
    });
    refetchPending();
  };

  return {
    vaultAddress,
    totalPoints: totalPoints as bigint | undefined,
    points: points as bigint | undefined,
    pending: pending as bigint | undefined,
    ethBalance: ethBalance?.value,
    deposit,
    claim,
    refetchPending,
    isWriting,
  };
};
