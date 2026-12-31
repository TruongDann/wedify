import { AntdProvider } from "@/components/AntdProvider";

export default function ResetPasswordLayout({ children }: { children: React.ReactNode }) {
  return <AntdProvider>{children}</AntdProvider>;
}
