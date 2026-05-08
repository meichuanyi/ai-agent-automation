import React from "react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    direction: "up" | "down";
  };
  color?: "primary" | "success" | "warning" | "destructive";
  loading?: boolean;
}

export function StatCard({
  label,
  value,
  subtext,
  icon,
  trend,
  color = "primary",
  loading = false,
}: StatCardProps) {
  const colorClasses = {
    primary: "glow-primary",
    success: "glow-success",
    warning: "border-yellow-500/20",
    destructive: "glow-destructive",
  };

  return (
    <div
      className={cn(
        "glass rounded-lg p-6 hover-glow transition-all duration-300",
        colorClasses[color]
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground mb-2">{label}</p>
          {loading ? (
            <div className="h-8 bg-gradient-to-r from-primary/20 to-primary/10 rounded animate-shimmer" />
          ) : (
            <p className="text-3xl font-bold text-foreground">{value}</p>
          )}
          {subtext && <p className="text-xs text-muted-foreground mt-2">{subtext}</p>}
        </div>
        {icon && <div className="text-2xl text-primary">{icon}</div>}
      </div>
      {trend && (
        <div className="flex items-center gap-2 mt-4">
          <span
            className={cn(
              "text-sm font-semibold",
              trend.direction === "up" ? "text-success" : "text-destructive"
            )}
          >
            {trend.direction === "up" ? "↑" : "↓"} {Math.abs(trend.value)}%
          </span>
          <span className="text-xs text-muted-foreground">vs last period</span>
        </div>
      )}
    </div>
  );
}
