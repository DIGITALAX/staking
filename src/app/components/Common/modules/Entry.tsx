"use client";

import { FunctionComponent, JSX, useEffect, useState } from "react";
import Badges from "./Badges";
import Scan from "./Scan";
import Unstake from "./Unstake";
import Stats from "./Stats";
import PoolSearch from "./PoolSearch";
import Recuts from "./Recuts";
import Matroid from "./Matroid";

export const PANEL_SLUGS = ["stats", "unstake", "matroid", "pools", "recuts"];

const slugToIndex = (hash: string): number => {
  const slug = hash.replace(/^#/, "").toLowerCase();
  const i = PANEL_SLUGS.indexOf(slug);
  return i >= 0 ? i : -1;
};

const Entry: FunctionComponent<{ dict: any }> = ({ dict }): JSX.Element => {
  const [panelIndex, setPanelIndex] = useState<number>(0);

  useEffect(() => {
    const apply = (): void => {
      const i = slugToIndex(window.location.hash);
      if (i >= 0) setPanelIndex(i);
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  const selectPanel = (i: number): void => {
    setPanelIndex(i);
    const slug = PANEL_SLUGS[i];
    if (slug && typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${slug}`);
    }
  };

  return (
    <div className="relative w-full flex flex-col h-fit min-h-screen">
      <Scan
        dict={dict}
        selectedPanel={panelIndex}
        onPanelSelect={selectPanel}
      />

      <div className="relative -top-3 w-full h-full flex flex-col bg-shame py-3 px-3 md:py-10 md:px-10 gap-10">
        <div className="relative w-full justify-center h-fit">
          {panelIndex === 0 ? (
            <Stats dict={dict} />
          ) : panelIndex === 1 ? (
            <Unstake dict={dict} />
          ) : panelIndex === 2 ? (
            <Matroid dict={dict} />
          ) : panelIndex === 3 ? (
            <PoolSearch dict={dict} />
          ) : (
            <Recuts dict={dict} />
          )}
        </div>
        <div className="flex relative w-full items-center justify-center py-10"></div>
      </div>
      <div className="relative w-full h-20"></div>
      <Badges dict={dict} />
    </div>
  );
};

export default Entry;
