import { AntdProvider } from "@/components/AntdProvider";

export default function EditorLayout({ children }: { children: React.ReactNode }) {
  return <AntdProvider>{children}</AntdProvider>;
}
