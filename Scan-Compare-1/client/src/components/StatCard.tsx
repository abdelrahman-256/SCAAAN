import { CyberCard } from "./CyberCard";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  color?: "primary" | "accent" | "destructive" | "secondary";
  className?: string;
}

export function StatCard({ title, value, icon: Icon, trend, color = "primary", className }: StatCardProps) {
  const colorStyles = {
    primary: "text-primary border-primary/30",
    accent: "text-accent border-accent/30",
    destructive: "text-destructive border-destructive/30",
    secondary: "text-secondary border-secondary/30",
  };

  return (
    <CyberCard className={cn("flex items-center space-x-4", className)}>
      <div className={cn(
        "p-3 rounded-lg border bg-background/50 backdrop-blur-sm", 
        colorStyles[color].split(" ")[1],
        colorStyles[color].split(" ")[0]
      )}>
        <Icon className="w-8 h-8" />
      </div>
      <div>
        <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
        <h3 className={cn("text-2xl font-bold font-display", colorStyles[color].split(" ")[0])}>
          {value}
        </h3>
        {trend && (
          <p className="text-xs text-muted-foreground mt-1 font-mono">{trend}</p>
        )}
      </div>
    </CyberCard>
  );
}
