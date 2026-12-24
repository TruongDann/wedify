import React from "react";
import { HomeHero } from "./HomeHero";
import { HomeAnnouncement, HomeCta, HomeFaq, HomeHosting, HomeProducts, HomeQuickActions } from "./HomeSections";
import { SiteShell } from "./SiteShell";

export const HomeContent: React.FC = () => (
  <SiteShell banner={<HomeAnnouncement />}>
    <main>
      <HomeHero />
      <HomeQuickActions />
      <HomeProducts />
      <HomeHosting />
      <HomeFaq />
      <HomeCta />
    </main>
  </SiteShell>
);
