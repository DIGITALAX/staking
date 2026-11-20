import { useContext } from "react";
import { useAccount } from "wagmi";
import { useModal } from "connectkit";
import { waitForTransactionReceipt } from "wagmi/actions";
import { config, ModalContext } from "@/app/providers";
import { CONTRACTS_PAUSED_EVENT } from "@/app/lib/constants";

const useTx = () => {
  const context = useContext(ModalContext);
  const { isConnected } = useAccount();
  const { setOpen } = useModal();

  const track = async (
    label: string,
    fn: () => Promise<`0x${string}`>,
    chainId?: number,
  ): Promise<boolean> => {
    if (!isConnected) {
      setOpen(true);
      return false;
    }
    context?.setTxModal({ open: true, status: "wallet", label });
    try {
      const hash = await fn();
      context?.setTxModal({ open: true, status: "pending", label, hash });
      await waitForTransactionReceipt(config, { hash, chainId } as any);
      context?.setTxModal({ open: true, status: "success", label, hash });
      return true;
    } catch (err: any) {
      console.log("tx failed", err);
      if (err?.message === CONTRACTS_PAUSED_EVENT) {
        context?.setTxModal({ open: false, status: "wallet" });
        return false;
      }
      context?.setTxModal({
        open: true,
        status: "error",
        label,
        message: err?.shortMessage || err?.message,
      });
      return false;
    }
  };

  return { track };
};

export default useTx;
