import { AntdProvider } from "@/components/AntdProvider";

export default function VerifyEmailLayout({ children }: { children: React.ReactNode }) {
  return <AntdProvider>{children}</AntdProvider>;
}
