import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress"; // Assuming shadcn Progress exists or I'll use standard div
import { cn } from "@/lib/utils";

interface MBTIChartProps {
  mbtiType: string;
  className?: string;
}

// Helper to determine score based on type (simulated for MVP)
const getScore = (type: string, trait: string) => {
  return type.toUpperCase().includes(trait) ? 70 : 30;
};

export function MBTIChart({ mbtiType, className }: MBTIChartProps) {
  if (!mbtiType || mbtiType.length !== 4) return null;

  const type = mbtiType.toUpperCase();
  
  const dimensions = [
    { left: "E", leftLabel: "외향", right: "I", rightLabel: "내향", val: getScore(type, "E") },
    { left: "S", leftLabel: "감각", right: "N", rightLabel: "직관", val: getScore(type, "S") },
    { left: "T", leftLabel: "사고", right: "F", rightLabel: "감정", val: getScore(type, "T") },
    { left: "J", leftLabel: "판단", right: "P", rightLabel: "인식", val: getScore(type, "J") },
  ];

  return (
    <Card className={cn("border bg-card/50", className)}>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold text-center">MBTI 성향 분포</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {dimensions.map((d) => (
          <div key={d.left} className="space-y-2">
            <div className="flex justify-between text-sm font-medium text-muted-foreground">
              <span className={cn(type.includes(d.left) && "text-primary font-bold")}>
                {d.left} ({d.leftLabel})
              </span>
              <span className={cn(type.includes(d.right) && "text-primary font-bold")}>
                {d.right} ({d.rightLabel})
              </span>
            </div>
            <div className="relative h-3 w-full bg-secondary rounded-full overflow-hidden">
                {/* Background (Right/Gray side assumption) */}
                <div 
                    className="absolute top-0 left-0 h-full bg-primary transition-all duration-1000 ease-out rounded-full"
                    style={{ width: `${d.val}%` }}
                />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground/60">
                 <span>{d.val}%</span>
                 <span>{100 - d.val}%</span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
