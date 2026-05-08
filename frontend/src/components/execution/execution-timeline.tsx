import React from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { cn } from "@/lib/utils";

export interface ExecutionStep {
  id: string;
  name: string;
  type: "llm" | "http" | "tool" | "conditional" | "loop";
  status: "pending" | "running" | "success" | "error";
  duration?: number;
  startTime: string;
  error?: string;
  metadata?: Record<string, any>;
}

interface ExecutionTimelineProps {
  steps: ExecutionStep[];
  currentStep?: string;
}

function getStepTypeIcon(type: ExecutionStep["type"]) {
  const icons = {
    llm: "🤖",
    http: "🌐",
    tool: "🔧",
    conditional: "⚡",
    loop: "🔄",
  };
  return icons[type];
}

function getStepStatusColor(status: ExecutionStep["status"]) {
  const colors = {
    pending: "text-muted-foreground border-muted",
    running: "text-blue-400 border-blue-400/50 animate-pulse",
    success: "text-success border-success/50",
    error: "text-destructive border-destructive/50",
  };
  return colors[status];
}

export function ExecutionTimeline({
  steps,
  currentStep,
}: ExecutionTimelineProps) {
  return (
    <GlassCard glow="primary" hoverable={false}>
      <h3 className="text-lg font-semibold mb-6">Execution Timeline</h3>

      <div className="space-y-4">
        {steps.map((step, index) => {
          const isActive = currentStep === step.id;
          const isCompleted = step.status === "success" || step.status === "error";

          return (
            <div key={step.id} className="relative">
              {/* Timeline connector */}
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "absolute left-5 top-12 w-0.5 h-8 transition-colors duration-300",
                    isCompleted ? "bg-success/50" : "bg-border/50"
                  )}
                />
              )}

              {/* Step */}
              <div
                className={cn(
                  "relative flex gap-4 p-4 rounded-lg transition-all duration-300",
                  isActive && "bg-primary/10 border border-primary/30 glow-primary/30",
                  !isActive && "hover:bg-card/50 border border-border/30"
                )}
              >
                {/* Status indicator */}
                <div className="flex-shrink-0 flex flex-col items-center">
                  <div
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full border-2 text-lg",
                      getStepStatusColor(step.status),
                      step.status === "running" && "glow-primary"
                    )}
                  >
                    {getStepTypeIcon(step.type)}
                  </div>
                </div>

                {/* Step details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <h4 className="font-medium text-foreground">{step.name}</h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        {step.type} • {step.status}
                      </p>
                    </div>
                    {step.duration && (
                      <span className="text-xs font-mono text-muted-foreground whitespace-nowrap">
                        {(step.duration / 1000).toFixed(2)}s
                      </span>
                    )}
                  </div>

                  {step.error && (
                    <div className="mt-2 p-2 bg-destructive/10 rounded border border-destructive/30">
                      <p className="text-xs text-destructive font-mono">{step.error}</p>
                    </div>
                  )}

                  {step.metadata?.tokens && (
                    <div className="mt-2 flex gap-3 text-xs text-muted-foreground">
                      <span>💬 {step.metadata.tokens} tokens</span>
                      {step.metadata.cost && <span>💰 ${step.metadata.cost}</span>}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}
