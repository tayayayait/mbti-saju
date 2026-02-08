import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { 
  Dna, 
  Brain, 
  Sparkles, 
  Activity, 
  CheckCircle2, 
  Menu
} from "lucide-react";

interface TableOfContentsProps {
  activeSection: string;
  onSectionClick: (id: string) => void;
  className?: string;
  isOpen?: boolean;
  onClose?: () => void;
}

const SECTIONS = [
  { id: "summary", label: "요약", icon: Dna },
  { id: "saju", label: "분석", icon: Sparkles },
  { id: "mbti", label: "성격", icon: Brain },
  { id: "integrated", label: "통찰", icon: Activity },
  { id: "solutions", label: "솔루션", icon: CheckCircle2 },
];

export function TableOfContents({ activeSection, onSectionClick, className, isOpen, onClose }: TableOfContentsProps) {
  return (
    <>
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-72 bg-white/80 backdrop-blur-md border-r border-slate-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:flex lg:flex-col lg:h-full p-6",
        isOpen ? "translate-x-0" : "-translate-x-full",
        className
      )}>
        {/* Logo / Header */}
         <div className="flex items-center gap-3 mb-10 px-2 mt-4 lg:mt-0">
             <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-purple-800 flex items-center justify-center text-white font-bold text-lg shadow-[0_0_15px_rgba(137,90,246,0.3)]">
                 D
             </div>
             <div className="flex flex-col">
                  <h1 className="text-slate-900 text-lg font-bold font-display leading-tight">나의 리포트</h1>
                  <p className="text-slate-500 text-xs uppercase tracking-wider">프리미엄 에디션</p>
             </div>
         </div>

         {/* Navigation Items */}
         <nav className="flex flex-col gap-2 flex-1">
             {SECTIONS.map((section) => {
                 const Icon = section.icon;
                 const isActive = activeSection === section.id;
                 return (
                     <button
                        key={section.id}
                        onClick={() => {
                            onSectionClick(section.id);
                            onClose?.(); // Close mobile menu on click
                        }}
                        className={cn(
                            "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group w-full text-left",
                            isActive 
                                ? "bg-primary/10 text-primary border border-primary/20 shadow-sm" 
                                : "text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-transparent"
                        )}
                     >
                         <Icon className={cn(
                             "w-5 h-5 transition-colors",
                             isActive ? "text-primary" : "text-slate-400 group-hover:text-slate-600"
                         )} />
                         <span className="font-medium">{section.label}</span>
                     </button>
                 );
             })}
         </nav>
      </aside>

      {/* Overlay for mobile */}
      {isOpen && (
          <div 
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 lg:hidden"
            onClick={onClose}
          />
      )}
    </>
  );
}

// Mobile Toggle Button
export function TableOfContentsToggle({ onClick }: { onClick: () => void }) {
    return (
        <button 
            onClick={onClick}
            className="lg:hidden fixed top-4 right-4 z-50 p-2 rounded-lg bg-white/80 backdrop-blur border border-slate-200 text-slate-900 shadow-sm"
        >
            <Menu className="w-6 h-6" />
        </button>
    );
}
