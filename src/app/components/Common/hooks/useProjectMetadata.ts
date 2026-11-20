import { useEffect, useState } from "react";
import { INFURA_GATEWAY } from "@/app/lib/constants";
import { MatroidProjectMetadata } from "@/app/lib/queries/matroid";

export type ProjectMeta = {
  title?: string;
  description?: string;
  image?: string;
  link?: string;
  languages?: string[];
};

export const resolveUri = (raw?: string | null): string | undefined => {
  const uri = (raw || "").trim();
  if (!uri) return undefined;
  if (uri.startsWith("ipfs://")) {
    const cid = uri.slice(7).replace(/^ipfs\//, "");
    return `${INFURA_GATEWAY}/ipfs/${cid}`;
  }
  if (uri.startsWith("https://")) return uri;
  if (uri.startsWith("ar://")) return `https://arweave.net/${uri.slice(5)}`;
  return undefined;
};

const TRUSTED_METADATA_HOSTS: string[] = [
  new URL(INFURA_GATEWAY).host,
  "arweave.net",
];

export const resolveMetadataUri = (raw?: string | null): string | undefined => {
  const resolved = resolveUri(raw);
  if (!resolved) return undefined;
  try {
    const url = new URL(resolved);
    if (url.protocol !== "https:") return undefined;
    if (!TRUSTED_METADATA_HOSTS.includes(url.host.toLowerCase())) {
      return undefined;
    }
    return url.toString();
  } catch (err: any) {
    return undefined;
  }
};

const textOf = (value: unknown): string | undefined =>
  typeof value === "string" && value ? value : undefined;

const fetchMeta = async (url: string): Promise<ProjectMeta | null> => {
  const res = await fetch(url, { credentials: "omit" });
  if (!res.ok) return null;
  const json = await res.json();
  if (!json || typeof json !== "object") return null;
  const meta: ProjectMeta = {
    title: textOf(json.title),
    description: textOf(json.description),
    image: textOf(json.image),
    link: textOf(json.link),
    languages: Array.isArray(json.languages)
      ? json.languages.filter((item: unknown) => typeof item === "string")
      : undefined,
  };
  return validMeta(meta) ? meta : null;
};

const validMeta = (c: ProjectMeta | null): boolean =>
  Boolean(c && typeof c === "object" && (c.title || c.description || c.image));

export const useProjectsMetadata = (
  projects: {
    id: string;
    metadataUri?: string | null;
    indexed?: MatroidProjectMetadata | null;
  }[],
): Record<string, ProjectMeta> => {
  const [metas, setMetas] = useState<Record<string, ProjectMeta>>({});
  const key = projects
    .map((p) => `${p.id}:${p.metadataUri ?? ""}:${p.indexed?.title ?? ""}`)
    .join("|");

  useEffect(() => {
    let active = true;
    const run = async () => {
      const next: Record<string, ProjectMeta> = {};
      await Promise.all(
        projects.map(async (p) => {
          const base: ProjectMeta = {
            title: p.indexed?.title || undefined,
            description: p.indexed?.description || undefined,
            image: p.indexed?.image || undefined,
            link: p.indexed?.link || undefined,
            languages: p.indexed?.languages || undefined,
          };
          if (!base.title) {
            const url = resolveMetadataUri(p.metadataUri);
            if (url) {
              try {
                const json = await fetchMeta(url);
                if (json) {
                  base.title = base.title || json.title;
                  base.description = base.description || json.description;
                  base.image = base.image || json.image;
                  base.link = base.link || json.link;
                  base.languages = base.languages?.length
                    ? base.languages
                    : json.languages;
                }
              } catch (err) {
                console.log("project metadata fetch failed", err);
              }
            }
          }
          next[p.id] = base;
        }),
      );
      if (active) setMetas(next);
    };
    run();
    return () => {
      active = false;
    };
  }, [key]);

  return metas;
};

const useProjectMetadata = (
  metadataUri?: string | null,
  indexed?: MatroidProjectMetadata | null,
): ProjectMeta => {
  const [fetched, setFetched] = useState<ProjectMeta | null>(null);

  useEffect(() => {
    let active = true;
    if (indexed?.title) return;
    const url = resolveMetadataUri(metadataUri);
    if (!url) return;
    const run = async () => {
      try {
        const json = await fetchMeta(url);
        if (active && json) {
          setFetched(json);
        }
      } catch (err) {
        console.log("project metadata fetch failed", err);
      }
    };
    run();
    return () => {
      active = false;
    };
  }, [metadataUri, indexed?.title]);

  return {
    title: indexed?.title || fetched?.title,
    description: indexed?.description || fetched?.description,
    image: indexed?.image || fetched?.image,
    link: indexed?.link || fetched?.link,
    languages: indexed?.languages?.length
      ? indexed.languages
      : fetched?.languages,
  };
};

export default useProjectMetadata;
