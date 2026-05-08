import React from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { cn } from "@/lib/utils";

export interface ActivityItem {
  id: string;
  name: string;
  status: "idle" | "running" | "success" | "error" | "warning";
  agent?: string;
  timestamp: string;
  type?: "workflow" | "task" | "agent";
}

interface LiveActivityFeedProps {
  items: ActivityItem[];
  loading?: boolean;
  onItemClick?: (item: ActivityItem) => void;
}

function ActivitySkeleton() {
  return (
    <div className="glass rounded-lg p-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="h-6 w-6 rounded-full bg-muted/30" />
          <div className="space-y-2">
            <div className="h-4 w-32 rounded bg-muted/30 animate-shimmer" />
            <div className="h-3 w-24 rounded bg-muted/20" />
          </div>
        </div>
        <div className="h-3 w-16 rounded bg-muted/20" />
      </div>
    </div>
  );
}

export function LiveActivityFeed({
  items,
  loading = false,
  onItemClick,
}: LiveActivityFeedProps) {
  const timeAgo = (dateString: string) => {
    const diff = Date.now() - new Date(dateString).getTime();
    const minutes = Math.floor(diff / 60000);

    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes} min ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hr ago`;

    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? "s" : ""} ago`;
  };

  return (
    <GlassCard glow="accent" hoverable={false}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-foreground">Live Activity Feed</h2>
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-success animate-pulse-glow" />
          <span className="text-xs text-muted-foreground">Live</span>
        </div>
      </div>

      <div className="space-y-3">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <ActivitySkeleton key={i} />
          ))
        ) : items.length > 0 ? (
          items.map((item) => (
            <div
              key={item.id}
              onClick={() => onItemClick?.(item)}
              className={cn(
                "flex items-center justify-between rounded-lg bg-card/50 p-4",
                "hover:bg-card/80 transition-colors duration-300",
                "border border-border/30 hover:border-primary/30",
                onItemClick && "cursor-pointer"
              )}
            >
              <div className="flex items-center gap-4 flex-1">
                <StatusIndicator
                  status={item.status}
                  size="md"
                  animated={item.status === "running"}
                />

                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate">{item.name}</p>
                  {item.agent && (
                    <p className="text-xs text-muted-foreground mt-1">{item.agent}</p>
                  )}
                </div>
              </div>

              <span className="text-xs text-muted-foreground ml-4 whitespace-nowrap">
                {timeAgo(item.timestamp)}
              </span>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground opacity-70 text-center py-8">
            No recent activity
          </p>
        )}
      </div>
    </GlassCard>
  );
}
