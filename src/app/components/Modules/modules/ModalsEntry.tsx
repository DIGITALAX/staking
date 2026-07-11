"use client";

import { ModalContext } from "@/app/providers";
import { useContext } from "react";
import { AiOutlineLoading } from "react-icons/ai";

export default function ModalsEntry({ dict }: { dict: any }) {
  const context = useContext(ModalContext);
  const tx = context?.txModal;

  if (!tx?.open) return <></>;

  const close = () =>
    context?.setTxModal((prev) => ({ ...prev, open: false }));

  const busy = tx.status === "wallet" || tx.status === "pending";
  const title = dict?.[tx.label || ""] || tx.label || "";
  const statusText =
    tx.status === "wallet"
      ? dict?.txWallet
      : tx.status === "pending"
        ? dict?.txPending
        : tx.status === "success"
          ? dict?.txSuccess
          : dict?.txError;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-offBlack/60 p-4"
      onClick={busy ? undefined : close}
    >
      <div
        id="crt"
        className="relative w-80 max-w-full h-fit flex flex-col rounded-2xl bg-offBlack border border-white/20 text-white font-dosis text-center p-6 gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative w-full h-fit flex flex-row justify-center text-sm uppercase">
          {title}
        </div>
        <div className="relative w-full h-fit flex flex-col items-center gap-3">
          {busy && (
            <div className="relative w-fit h-fit flex animate-spin">
              <AiOutlineLoading color="white" size={20} />
            </div>
          )}
          <div
            className={`relative w-full h-fit flex flex-row justify-center text-xs ${
              tx.status === "success"
                ? "text-verde"
                : tx.status === "error"
                  ? "text-gran"
                  : "text-white/80"
            }`}
          >
            {statusText}
          </div>
          {tx.status === "error" && tx.message && (
            <div className="relative w-full h-fit flex flex-row justify-center text-white/50 text-xs break-all max-h-24 overflow-y-scroll">
              {tx.message}
            </div>
          )}
          {tx.hash && (
            <div className="relative w-full h-fit flex flex-row justify-center text-white/40 text-xs break-all">
              {tx.hash}
            </div>
          )}
        </div>
        {!busy && (
          <div
            className="relative w-fit h-fit flex flex-row self-center px-4 py-1.5 rounded-md border border-white/40 cursor-pointer hover:bg-white/10 text-xs uppercase"
            onClick={close}
          >
            {dict?.txClose}
          </div>
        )}
      </div>
    </div>
  );
}
