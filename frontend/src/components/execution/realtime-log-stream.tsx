import React, { useEffect, useRef } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { cn } from "@/lib/utils";

export interface LogEntry {
  id: string;
  timestamp: string;
  level: "debug" | "info" | "warn" | "error";
  message: string;
  metadata?: Record<string, any>;
}

interface RealtimeLogStreamProps {
  logs: LogEntry[];
  autoScroll?: boolean;
  maxHeight?: string;
}

function getLevelColor(level: LogEntry["level"]) {
  const colors = {
    debug: "text-muted-foreground",
    info: "text-blue-400",
    warn: "text-warning",
    error: "text-destructive",
  };
  return colors[level];
}

function getLevelBgColor(level: LogEntry["level"]) {
  const colors = {
    debug: "bg-muted/20",
    info: "bg-blue-500/10",
    warn: "bg-warning/10",
    error: "bg-destructive/10",
  };
  return colors[level];
}

export function RealtimeLogStream({
  logs,
  autoScroll = true,
  maxHeight = "max-h-96",
}: RealtimeLogStreamProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  return (
    <GlassCard glow="none" hoverable={false} className="p-0 overflow-hidden">
      <div className="flex items-center justify-between border-b border-border/30 px-6 py-4">
        <h3 className="text-lg font-semibold">Logs</h3>
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-success animate-pulse-glow" />
          <span className="text-xs text-muted-foreground">Live</span>
        </div>
      </div>

      <div
        ref={scrollRef}
        className={cn("overflow-y-auto font-mono text-sm", maxHeight)}
      >
        {logs.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-muted-foreground">
            <p>Waiting for logs...</p>
          </div>
        ) : (
          <div className="space-y-1 p-6">
            {logs.map((log) => (
              <div key={log.id} className={cn("relative pl-4", getLevelBgColor(log.level))}>
                <div className="flex gap-3 items-start py-1">
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                  <span
                    className={cn(
                      "text-xs font-bold uppercase whitespace-nowrap",
                      getLevelColor(log.level)
                    )}
                  >
                    {log.level}
                  </span>
                  <span className="text-foreground/80 flex-1 break-words">
                    {log.message}
                  </span>
                </div>
                {log.metadata && Object.keys(log.metadata).length > 0 && (
                  <div className="ml-[calc(var(--font-size)*2)] text-xs text-muted-foreground/70 pl-2 border-l border-border/30">
                    {Object.entries(log.metadata).map(([key, value]) => (
                      <div key={key}>
                        {key}: {JSON.stringify(value).substring(0, 50)}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </GlassCard>
  );
}
