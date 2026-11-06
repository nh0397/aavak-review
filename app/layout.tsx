import type { ReactNode } from "react";
import "./style.css";
export const metadata = { title: "આવકનો દાખલો · અરજી ચકાસણી" };
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="gu">
      <body>{children}</body>
    </html>
  );
}
