"use client";

import { ModalContext } from "@/app/providers";
import { NOTICE_URL, NOTICE_URL_LABEL } from "@/app/lib/constants";
import { usePathname } from "next/navigation";
import { useContext } from "react";

export default function NoticeEntry({ dict }: { dict: any }) {
  const context = useContext(ModalContext);
  const path = usePathname();

  if (!context?.noticeOpen) return <></>;

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-offBlack/60 p-4"
      dir={path?.includes("/ar") ? "rtl" : "ltr"}
      onClick={context.hideNotice}
    >
      <div
        className="relative w-80 max-w-full h-fit flex flex-col rounded-2xl bg-offBlack border border-white/20 text-white font-dosis text-center p-6 gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative w-full h-fit flex flex-row justify-center text-xs text-white/80 leading-relaxed">
          <p className="relative w-full break-words">
            {dict?.contractNotice}{" "}
            <a
              href={NOTICE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-white hover:opacity-70"
              dir="ltr"
            >
              {NOTICE_URL_LABEL}
            </a>
            .
          </p>
        </div>
        <div
          className="relative w-fit h-fit flex flex-row self-center px-4 py-1.5 rounded-md border border-white/40 cursor-pointer hover:bg-white/10 text-xs uppercase"
          onClick={context.hideNotice}
        >
          {dict?.txClose}
        </div>
      </div>
    </div>
  );
}
