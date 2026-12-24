import { AntdProvider } from "@/components/AntdProvider";

export default function TemplatesLayout({ children }: { children: React.ReactNode }) {
  return <AntdProvider>{children}</AntdProvider>;
}
