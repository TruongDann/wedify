import React from "react";
import { HomeHeader } from "./HomeHeader";
import { HomeFooter } from "./HomeSections";

/** Khung chung của trang công khai: thanh trên và chân trang như trang chủ. `banner` nằm trên thanh điều hướng. */
export function SiteShell({ banner, children }: { banner?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div id="top" className="min-h-screen bg-surface-subtle">
      {banner}
      <HomeHeader />
      {children}
      <HomeFooter />
    </div>
  );
}
