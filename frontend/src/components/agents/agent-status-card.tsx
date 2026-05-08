import React from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { Bot, ActivitySquare, Clock, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface AgentStatusCardProps {
  id: string;
  name: string;
  status: "idle" | "running" | "error";
  tasksCompleted: number;
  avgResponseTime: number; // milliseconds
  successRate: number; // percentage
  lastRun?: string;
  recentTasks?: Array<{
    name: string;
    status: "success" | "error" | "running";
  }>;
}

export function AgentStatusCard({
  id,
  name,
  status,
  tasksCompleted,
  avgResponseTime,
  successRate,
  lastRun,
  recentTasks = [],
}: AgentStatusCardProps) {
  const statusColor = {
    idle: "text-muted-foreground",
    running: "text-blue-400",
    error: "text-destructive",
  };

  return (
    <GlassCard glow={status === "running" ? "primary" : "accent"} interactive>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/20">
            <Bot className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{name}</h3>
            <p className="text-xs text-muted-foreground mt-1">Agent ID: {id.slice(0, 8)}</p>
          </div>
        </div>
        <StatusIndicator status={status} size="sm" animated={status === "running"} />
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-3 mb-4 pt-4 border-t border-border/30">
        <div>
          <p className="text-xs text-muted-foreground mb-1">Completed</p>
          <p className="text-lg font-semibold text-foreground">{tasksCompleted}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
            <Clock className="h-3 w-3" /> Response
          </p>
          <p className="text-lg font-semibold text-foreground">
            {(avgResponseTime / 1000).toFixed(1)}s
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
            <TrendingUp className="h-3 w-3" /> Success
          </p>
          <p className="text-lg font-semibold text-success">{successRate}%</p>
        </div>
      </div>

      {/* Last Run */}
      {lastRun && (
        <div className="text-xs text-muted-foreground">
          Last run: {new Date(lastRun).toLocaleDateString()}
        </div>
      )}

      {/* Recent Tasks */}
      {recentTasks.length > 0 && (
        <div className="mt-4 pt-4 border-t border-border/30">
          <p className="text-xs font-medium text-muted-foreground mb-2">Recent Tasks</p>
          <div className="space-y-1">
            {recentTasks.slice(0, 3).map((task, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <span className="truncate text-foreground/70">{task.name}</span>
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    task.status === "success" && "bg-success",
                    task.status === "error" && "bg-destructive",
                    task.status === "running" && "bg-blue-400 animate-pulse"
                  )}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </GlassCard>
  );
}
