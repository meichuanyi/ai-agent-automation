import React from "react";
import { cn } from "@/lib/utils";

interface StatusIndicatorProps {
  status: "idle" | "running" | "success" | "error" | "warning";
  label?: string;
  size?: "sm" | "md" | "lg";
  animated?: boolean;
}

export function StatusIndicator({
  status,
  label,
  size = "md",
  animated = true,
}: StatusIndicatorProps) {
  const statusConfig = {
    idle: {
      bgColor: "bg-muted",
      textColor: "text-muted-foreground",
      dotColor: "bg-muted-foreground",
    },
    running: {
      bgColor: "bg-blue-500/10",
      textColor: "text-blue-400",
      dotColor: "bg-blue-400",
      animated: true,
    },
    success: {
      bgColor: "bg-success/10",
      textColor: "text-success",
      dotColor: "bg-success",
    },
    error: {
      bgColor: "bg-destructive/10",
      textColor: "text-destructive",
      dotColor: "bg-destructive",
    },
    warning: {
      bgColor: "bg-warning/10",
      textColor: "text-warning",
      dotColor: "bg-warning",
    },
  };

  const config = statusConfig[status];
  const sizeClasses = {
    sm: "h-4 w-4 text-xs gap-1 px-2 py-0.5",
    md: "h-6 w-6 text-sm gap-2 px-3 py-1",
    lg: "h-8 w-8 text-base gap-3 px-4 py-1.5",
  };

  const dotSizes = {
    sm: "h-1.5 w-1.5",
    md: "h-2 w-2",
    lg: "h-2.5 w-2.5",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full",
        config.bgColor,
        sizeClasses[size],
        config.textColor
      )}
    >
      <div className="relative flex items-center justify-center">
        <div
          className={cn(
            dotSizes[size],
            "rounded-full",
            config.dotColor,
            animated && status === "running" && "animate-pulse-glow"
          )}
        />
        {animated && status === "running" && (
          <div
            className={cn(
              dotSizes[size],
              "rounded-full absolute",
              config.dotColor,
              "opacity-30 animate-ping"
            )}
            style={{
              animation: "ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite",
            }}
          />
        )}
      </div>
      {label && <span className="font-medium whitespace-nowrap">{label}</span>}
    </div>
  );
}
