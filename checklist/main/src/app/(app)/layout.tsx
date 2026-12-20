import Sidebar from "@/components/Sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="px-4 pb-24 pt-6 md:pb-8 md:pl-64 md:pr-8">{children}</main>
    </div>
  );
}
