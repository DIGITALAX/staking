"use client";

import { FunctionComponent, JSX, useState } from "react";
import { IoMdArrowDropdown, IoMdArrowDropright } from "react-icons/io";

const PoolDropdown: FunctionComponent<{
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  accent: "bluey" | "rosa";
}> = ({ options, value, onChange, accent }): JSX.Element => {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);
  const border = accent === "bluey" ? "border-bluey" : "border-rosa";
  const text = accent === "bluey" ? "text-bluey" : "text-rosa";

  return (
    <div className="relative w-full h-fit flex flex-col font-dosis text-xs text-white">
      <div
        className={`relative w-full h-9 flex flex-row items-center justify-between px-3 cursor-pointer rounded-md border ${border} bg-offBlack hover:opacity-80`}
        onClick={() => setOpen(!open)}
      >
        <span className="break-all text-left">{selected?.label || "—"}</span>
        {open ? (
          <IoMdArrowDropdown size={18} color="white" />
        ) : (
          <IoMdArrowDropright size={18} color="white" />
        )}
      </div>
      {open && (
        <div
          className={`absolute top-9 left-0 z-20 w-full flex flex-col rounded-md border ${border} bg-offBlack max-h-40 overflow-y-scroll`}
        >
          {options.map((option) => (
            <div
              key={option.value}
              className={`relative w-full h-fit flex flex-row px-3 py-2 cursor-pointer hover:bg-white/10 break-all ${
                option.value === value ? text : ""
              }`}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
            >
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PoolDropdown;
