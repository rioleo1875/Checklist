import Sidebar from "@/components/Sidebar";
import ThemeToggle from "@/components/ThemeToggle";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Sidebar />
      {/* Top bar with theme toggle */}
      <div className="fixed top-0 right-0 z-20 flex justify-end p-3 md:pl-64">
        <ThemeToggle />
      </div>
      <main className="px-4 pb-24 pt-14 md:pb-8 md:pl-64 md:pr-8 md:pt-14">{children}</main>
    </div>
  );
}
