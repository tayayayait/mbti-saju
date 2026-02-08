import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ReportLayoutProps {
  children: ReactNode;
  sidebar?: ReactNode;
  header?: ReactNode;
  className?: string;
}

export function ReportLayout({ children, sidebar, header, className }: ReportLayoutProps) {
  return (
    <div className="flex h-screen w-full relative bg-[#F5F5F7] font-display antialiased text-slate-900 overflow-hidden">
      {/* Background Orb Effect - Adjusted for Light Mode */}
      <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] rounded-full pointer-events-none z-0 bg-[radial-gradient(circle_at_center,rgba(137,90,246,0.15)_0%,rgba(255,255,255,0)_70%)] blur-[60px]" />
      <div className="absolute bottom-[-20%] left-[20%] w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none z-0" />

      {/* Sidebar (Desktop) */}
      {sidebar}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative z-10">
         {/* Mobile Header (if provided) */}
        {header}
        
        <main className={cn("flex-1 overflow-y-auto scroll-smooth", className)}>
          {children}
        </main>
      </div>
    </div>
  );
}
