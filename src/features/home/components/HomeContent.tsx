import React from "react";
import { HomeHero } from "./HomeHero";
import { HomeAnnouncement, HomeCta, HomeFaq, SectionTitle } from "./HomeSections";
import { HomeGuestActions, HomeGuestName, HomeSteps, HomeTemplates } from "./HomeShowcase";
import { HomeScreens } from "./HomeScreens";
import { SiteShell } from "./SiteShell";

/** `children` nằm trên phần câu hỏi thường gặp (bài viết mới) */
export const HomeContent: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <SiteShell banner={<HomeAnnouncement />}>
    <main className="scroll-rise">
      <HomeHero />
      <HomeTemplates />
      <HomeGuestName />
      <HomeSteps />
      <HomeGuestActions />
      <HomeScreens
        heading={
          <SectionTitle
            title="Tên hai bạn trên sân khấu"
            description="Nền chuyển động cho màn LED tiệc cưới và TV ngày dạm ngõ, mở link là chiếu hoặc tải file MP4."
          />
        }
      />
      {children}
      <HomeFaq />
      <HomeCta />
    </main>
  </SiteShell>
);
