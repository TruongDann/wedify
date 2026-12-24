import React from "react";
import { HomeHero } from "./HomeHero";
import { HomeAnnouncement, HomeCta, HomeFaq, HomeHosting, HomeProducts, HomeQuickActions } from "./HomeSections";
import { SiteShell } from "./SiteShell";

/** `children` nằm trên phần câu hỏi thường gặp (bài viết mới) */
export const HomeContent: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <SiteShell banner={<HomeAnnouncement />}>
    <main>
      <HomeHero />
      <HomeQuickActions />
      <HomeProducts />
      <HomeHosting />
      {children}
      <HomeFaq />
      <HomeCta />
    </main>
  </SiteShell>
);
