import { BottomNav } from "@/components/layout/bottom-nav";

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 overflow-auto safe-bottom">{children}</main>
      <BottomNav />
    </div>
  );
}
