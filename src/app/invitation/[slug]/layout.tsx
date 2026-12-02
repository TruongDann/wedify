import type { Metadata } from "next";
import { invitationShareMetadata } from "@/features/invitation/shareMetadata";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return invitationShareMetadata(slug);
}

export default function InvitationLayout({ children }: { children: React.ReactNode }) {
  return children;
}
