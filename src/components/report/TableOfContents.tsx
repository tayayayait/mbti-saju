
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Menu, List } from "lucide-react";
import { cn } from "@/lib/utils";

interface ToCItem {
  id: string;
  label: string;
}

interface TableOfContentsProps {
  items: ToCItem[];
  activeSection: string;
  onSectionClick: (id: string) => void;
  className?: string; // For custom layout positioning
}

export function TableOfContents({ items, activeSection, onSectionClick, className }: TableOfContentsProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Desktop Component
  const DesktopToC = () => (
    <nav className={cn("hidden lg:block w-64 sticky top-24 h-fit p-4 border rounded-lg bg-card/50 backdrop-blur-sm", className)}>
      <h3 className="font-semibold mb-4 flex items-center gap-2">
        <List className="h-4 w-4" />
        목차
      </h3>
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.id}>
            <button
              onClick={() => onSectionClick(item.id)}
              className={cn(
                "w-full text-left px-3 py-2 rounded-md text-sm transition-colors",
                activeSection === item.id
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );

  // Mobile Bottom Sheet / Floating Button
  const MobileToC = () => (
    <div className="lg:hidden fixed bottom-6 right-6 z-50 print:hidden">
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button size="icon" className="h-14 w-14 rounded-full shadow-lg bg-primary hover:bg-primary/90 text-white">
            <Menu className="h-6 w-6" />
            <span className="sr-only">목차 열기</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom" className="rounded-t-[20px] max-h-[80vh]">
          <SheetHeader className="text-left mb-4">
            <SheetTitle>리포트 목차</SheetTitle>
          </SheetHeader>
          <ul className="space-y-1 pb-8">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => {
                    onSectionClick(item.id);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "w-full text-left px-4 py-3 rounded-lg text-base transition-colors",
                    activeSection === item.id
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted-foreground hover:bg-muted"
                  )}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </SheetContent>
      </Sheet>
    </div>
  );

  return (
    <>
      <DesktopToC />
      <MobileToC />
    </>
  );
}
