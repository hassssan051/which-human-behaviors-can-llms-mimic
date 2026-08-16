import type { Metadata } from "next";
import Link from "next/link";
import { Layers3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

export const metadata: Metadata = {
  title: "Human Workflow Study",
  description: "Research application for matched human workflow observations",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <TooltipProvider>
          <div className="app-shell">
            <header className="site-header">
              <Link className="brand" href="/">
                <span className="brand-mark" aria-hidden="true"><Layers3 size={20} /></span>
                <span>Human Workflow Study</span>
              </Link>
              <Badge className="research-badge" variant="outline">Research prototype</Badge>
            </header>
            {children}
          </div>
        </TooltipProvider>
      </body>
    </html>
  );
}
