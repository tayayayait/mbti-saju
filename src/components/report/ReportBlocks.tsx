import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Recommendation } from "@/lib/types";
import { Check, Info, Lightbulb, Clock, Gauge, ArrowRight } from "lucide-react";

// --- ReportCallout ---

interface ReportCalloutProps {
  label?: string;
  text: string;
  tone?: "primary" | "info" | "warning";
  className?: string;
}

export function ReportCallout({ label, text, tone = "primary", className = "" }: ReportCalloutProps) {
  const styles = {
    primary: "bg-primary/5 border-primary/20",
    info: "bg-blue-500/5 border-blue-500/20",
    warning: "bg-orange-500/5 border-orange-500/20",
  };

  const icons = {
    primary: <Lightbulb className="w-5 h-5 text-primary" />,
    info: <Info className="w-5 h-5 text-blue-500" />,
    warning: <Info className="w-5 h-5 text-orange-500" />,
  };

  return (
    <div className={`p-4 rounded-lg border flex gap-3 ${styles[tone]} ${className} print-avoid-break`}>
      <div className="shrink-0 mt-0.5">{icons[tone]}</div>
      <div className="space-y-1">
        {label && <h4 className="font-semibold text-sm opacity-90">{label}</h4>}
        <p className="text-foreground/90 whitespace-pre-wrap leading-relaxed">{text}</p>
      </div>
    </div>
  );
}

// --- ReportTable ---

interface ReportTableProps {
  headers?: string[];
  rows: string[][];
  className?: string;
}

export function ReportTable({ headers, rows, className = "" }: ReportTableProps) {
  return (
    <div className={`overflow-hidden rounded-lg border border-border bg-card/50 ${className} print-avoid-break`}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          {headers && (
            <thead className="text-xs uppercase bg-muted/50 text-muted-foreground">
              <tr>
                {headers.map((h, i) => (
                  <th key={i} className="px-4 py-3 font-medium whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody className="divide-y divide-border/50">
            {rows.map((row, i) => (
              <tr key={i} className="hover:bg-muted/30 transition-colors">
                {row.map((cell, j) => (
                  <td key={j} className="px-4 py-3 align-top leading-relaxed text-foreground/90">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// --- ReportRecommendation ---

interface ReportRecommendationProps {
  item: Recommendation;
  index?: number;
}

export function ReportRecommendation({ item, index }: ReportRecommendationProps) {
  const difficultyColors = {
    easy: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    medium: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    hard: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  };

  return (
    <Card className="border shadow-sm hover:shadow-md transition-shadow print-avoid-break">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="secondary" className={difficultyColors[item.difficulty]}>
                <Gauge className="w-3 h-3 mr-1" />
                {item.difficulty.toUpperCase()}
              </Badge>
              <Badge variant="outline" className="text-muted-foreground">
                <Clock className="w-3 h-3 mr-1" />
                {item.time_to_start.replace("_", " ")}
              </Badge>
            </div>
            <CardTitle className="text-lg leading-snug">{item.title}</CardTitle>
          </div>
          {index !== undefined && (
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted text-muted-foreground font-bold text-sm shrink-0">
              {index + 1}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Steps */}
        <div className="space-y-2">
          <h5 className="text-sm font-medium text-muted-foreground">실행 방법</h5>
          <ul className="space-y-2">
            {item.how_to.map((step, i) => (
              <li key={i} className="flex gap-2 text-sm text-foreground/90">
                <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Expected Effect */}
        <div className="pt-3 border-t">
          <div className="flex gap-2 text-sm text-muted-foreground">
             <ArrowRight className="w-4 h-4 text-accent shrink-0 mt-0.5" />
             <span className="font-medium text-accent">기대 효과:</span>
             <span>{item.expected_effect}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}


// --- Helper: Block Renderer (Optional wrapper) ---
// If we had a generic block structure in types.ts (e.g. discriminated union), we would use this.
// For now, since types.ts has specific fields, we might just use the components directly in sections.
