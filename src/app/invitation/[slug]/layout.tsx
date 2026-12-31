import type { Metadata } from "next";
import { AntdProvider } from "@/components/AntdProvider";
import { CopyGuard } from "@/components/CopyGuard";
import { assertInvitationExists, invitationShareMetadata } from "@/features/invitation/shareMetadata";

interface InvitationLayoutProps {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return invitationShareMetadata(slug);
}

export default async function InvitationLayout({ children, params }: InvitationLayoutProps) {
  await assertInvitationExists((await params).slug);
  return (
    <AntdProvider>
      <CopyGuard />
      {children}
    </AntdProvider>
  );
}
