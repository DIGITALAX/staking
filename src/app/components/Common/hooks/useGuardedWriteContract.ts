import { useWriteContract } from "wagmi";
import {
  BLOCKED_CONTRACT_FUNCTIONS,
  CONTRACTS_PAUSED,
  CONTRACTS_PAUSED_EVENT,
} from "@/app/lib/constants";

const useGuardedWriteContract = () => {
  const { writeContractAsync, isPending, error } = useWriteContract();

  const guarded = ((params: any, options?: any) => {
    if (
      CONTRACTS_PAUSED &&
      BLOCKED_CONTRACT_FUNCTIONS.includes(params?.functionName)
    ) {
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event(CONTRACTS_PAUSED_EVENT));
      }
      return Promise.reject(new Error(CONTRACTS_PAUSED_EVENT));
    }
    return writeContractAsync(params, options);
  }) as typeof writeContractAsync;

  return { writeContractAsync: guarded, isPending, error };
};

export default useGuardedWriteContract;
