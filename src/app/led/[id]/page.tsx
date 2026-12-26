import type { Metadata } from "next";
import { LedDisplay } from "@/features/led/LedDisplay";

export const metadata: Metadata = {
  title: "Màn hình LED – Wedify",
  robots: { index: false, follow: false },
};

export default async function LedDisplayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <LedDisplay id={id} />;
}
