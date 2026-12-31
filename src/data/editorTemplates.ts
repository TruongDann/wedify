/**
 * Danh sách mẫu thiệp dùng chung cho tab "Mẫu" trong editor và thư viện mẫu ở Dashboard.
 * Thêm mẫu mới: dựng bằng data/templateBuilder.ts rồi thêm vào EDITOR_TEMPLATES.
 */

import type { EditorElement, Template } from "@/types/editor";
import {
  createImageElement,
  createShapeElement,
  createTextElement,
  createWidgetElement,
} from "@/features/editor/store/helpers/elementHelpers";
import { callaLetterTemplate } from "./callaLetterTemplate";
import { ivoryKeepsakeTemplate } from "./ivoryKeepsakeTemplate";
import { greenMeadowTemplate } from "./greenMeadowTemplate";
import { oliveGroveTemplate } from "./oliveGroveTemplate";
import { daisyEnvelopeTemplate } from "./daisyEnvelopeTemplate";
import { dragonPhoenixTemplate } from "./dragonPhoenixTemplate";
import { goldenLightTemplate } from "./goldenLightTemplate";
import { blueSeaTemplate } from "./blueSeaTemplate";
import { lavenderManorTemplate } from "./lavenderManorTemplate";
import { terracottaArchTemplate } from "./terracottaArchTemplate";
import { scrapbookRedTemplate } from "./scrapbookRedTemplate";
import { blushRuffleTemplate } from "./blushRuffleTemplate";
import { crimsonDrapeTemplate } from "./crimsonDrapeTemplate";
import { mossOrchidTemplate } from "./mossOrchidTemplate";
import { lotusAodaiTemplate } from "./lotusAodaiTemplate";
import { burgundyArchTemplate } from "./burgundyArchTemplate";
import { silverWhiteTemplate } from "./silverWhiteTemplate";
import { redRibbonTemplate } from "./redRibbonTemplate";
import { blueEnvelopeTemplate } from "./blueEnvelopeTemplate";
import { navyRoseTemplate } from "./navyRoseTemplate";
import { filmPageTemplate } from "./filmPageTemplate";
import { sunsetCoastTemplate } from "./sunsetCoastTemplate";
import { pinkBowTemplate } from "./pinkBowTemplate";
import { greenLetterTemplate } from "./greenLetterTemplate";
import { beigeLightTemplate } from "./beigeLightTemplate";
import { blushStudioTemplate } from "./blushStudioTemplate";
import { brownBearTemplate } from "./brownBearTemplate";
import { pinkMoonTemplate } from "./pinkMoonTemplate";
import { whiteStudioTemplate } from "./whiteStudioTemplate";
import { wayHomeTemplate } from "./wayHomeTemplate";
import { maroonTicketTemplate } from "./maroonTicketTemplate";
import { ivoryLaceTemplate } from "./ivoryLaceTemplate";
import { redLanternTemplate } from "./redLanternTemplate";
import { nightGardenTemplate } from "./nightGardenTemplate";
import { sageLanternTemplate } from "./sageLanternTemplate";
import { noirVillaTemplate } from "./noirVillaTemplate";
import { lotusBlessingTemplate } from "./lotusBlessingTemplate";

export const EDITOR_TEMPLATES: Template[] = [
  navyRoseTemplate,
  filmPageTemplate,
  sunsetCoastTemplate,
  pinkBowTemplate,
  greenLetterTemplate,
  beigeLightTemplate,
  blushStudioTemplate,
  brownBearTemplate,
  whiteStudioTemplate,
  wayHomeTemplate,
  maroonTicketTemplate,
  ivoryLaceTemplate,
  pinkMoonTemplate,
  redLanternTemplate,
  nightGardenTemplate,
  sageLanternTemplate,
  noirVillaTemplate,
  lotusBlessingTemplate,
  burgundyArchTemplate,
  silverWhiteTemplate,
  redRibbonTemplate,
  blueEnvelopeTemplate,
  blushRuffleTemplate,
  crimsonDrapeTemplate,
  mossOrchidTemplate,
  lotusAodaiTemplate,
  dragonPhoenixTemplate,
  goldenLightTemplate,
  blueSeaTemplate,
  lavenderManorTemplate,
  terracottaArchTemplate,
  scrapbookRedTemplate,
  daisyEnvelopeTemplate,
  greenMeadowTemplate,
  callaLetterTemplate,
  oliveGroveTemplate,
  ivoryKeepsakeTemplate,
];

export const getEditorTemplate = (id: string | null | undefined): Template | null =>
  (id && EDITOR_TEMPLATES.find((template) => template.id === id)) || null;

/** Đường dẫn mở editor với mẫu đã chọn. */
export const editorTemplateHref = (id: string) => `/editor?template=${encodeURIComponent(id)}`;

/** Bổ sung thuộc tính còn thiếu cho phần tử mẫu (mẫu có thể chỉ khai báo một phần). */
export const withTemplateDefaults = (el: EditorElement): EditorElement => {
  const base = (() => {
    switch (el.type) {
      case "text":
        return createTextElement();
      case "image":
        return createImageElement(el.src);
      case "shape":
        return createShapeElement(el.shapeType);
      case "widget":
        return createWidgetElement(el.widget);
      default:
        return {};
    }
  })();
  return { ...base, ...el } as EditorElement;
};
