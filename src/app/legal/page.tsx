import { redirect } from "next/navigation";
import { LEGAL_LINKS, legalHref } from "@/features/legal/links";

export default function LegalIndexPage() {
  redirect(legalHref(LEGAL_LINKS[0].slug));
}
