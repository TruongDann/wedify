import { AntdProvider } from "@/components/AntdProvider";

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return <AntdProvider>{children}</AntdProvider>;
}
