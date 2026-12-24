import { AntdProvider } from "@/components/AntdProvider";
import { CopyGuard } from "@/components/CopyGuard";

export default function TemplatesLayout({ children }: { children: React.ReactNode }) {
  return (
    <AntdProvider>
      <CopyGuard />
      {children}
    </AntdProvider>
  );
}
