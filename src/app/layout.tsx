import type { Metadata, Viewport } from "next";
import "@/styles/tokens.css";
import "@/styles/base.css";
import { PhoneFrame } from "@/components/layout/PhoneFrame";

export const metadata: Metadata = {
  title: {
    default: "接龙大师工资条",
    template: "%s · 接龙大师",
  },
  description: "接龙大师工资条的可交互原型",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <PhoneFrame>{children}</PhoneFrame>
      </body>
    </html>
  );
}
