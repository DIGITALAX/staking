import { Post } from "@lens-protocol/client";

export interface TxModal {
  open: boolean;
  status: "wallet" | "pending" | "success" | "error";
  label?: string;
  hash?: `0x${string}`;
  message?: string;
}

export interface FullScreenVideo {
  open: boolean;
  time?: number;
  duration?: number;
  isPlaying?: boolean;
  volume?: number;
  volumeOpen?: boolean;
  allVideos: Post[];
  cursor?: string | undefined;
  index: number;
}