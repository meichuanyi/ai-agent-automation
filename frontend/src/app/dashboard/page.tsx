"use client";

import { useEffect } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GlassCard, GlassCardContent } from "@/components/ui/glass-card";
import { StatCard } from "@/components/ui/stat-card";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { AuthGuard } from "@/components/auth/auth-guard";
import { Activity, Workflow, ListChecks, Bot, Calendar, TrendingUp } from "lucide-react";
import { useAssistantContext } from "@/context/assistant-context";
import { useApi } from "@/hooks/useApi";

/* -----------------------------
   Types
------------------------------ */

type DashboardStats = {
  workflows: number;
  tasks: number;
  runningTasks: number;
  agents: number;
  schedules: number;
};

type Task = {
  _id: string;
  name: string;
  status: "pending" | "running" | "completed" | "failed";
  startedAt: string;
  metadata?: {
    runningBy?: string;
  };
};

/* -----------------------------
   Skeleton
------------------------------ */

function StatSkeleton() {
  return (
    <GlassCard className="p-6 animate-pulse">
      <div className="h-10 w-10 rounded-lg bg-muted/30" />
      <div className="mt-4 space-y-2">
        <div className="h-8 w-20 rounded bg-muted/30 animate-shimmer" />
        <div className="h-4 w-24 rounded bg-muted/20" />
      </div>
    </GlassCard>
  );
}

function ActivitySkeleton() {
  return (
    <div className="glass rounded-lg p-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="h-6 w-16 rounded bg-muted/30" />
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

/* -----------------------------
   Page
------------------------------ */

function DashboardPageInner() {
  const { setContext, clearContext } = useAssistantContext();

  const { data: stats, loading: statsLoading } =
    useApi<DashboardStats>("/dashboard/stats");

  const { data: tasks, loading: tasksLoading } =
  useApi<Task[]>("/tasks");

  const recentTasks = tasks?.slice(0, 8) ?? [];
  console.log("statsLoading: ", statsLoading);
  console.log("stats: ", stats);
  console.log("tasksData: ", recentTasks);

  /* -----------------------------
     Assistant context
  ------------------------------ */
  useEffect(() => {
    if (!stats || statsLoading) return;

    setContext({
      page: "dashboard",
      dashboardStats: stats,
      recentActivity: recentTasks.slice(0, 5).map((task) => ({
        type: "task",
        name: task.name,
        status: task.status,
      })),
    });

    return () => clearContext();
  }, [stats, recentTasks.length, statsLoading]);

  /* -----------------------------
     Helpers
  ------------------------------ */
  function timeAgo(dateString: string) {
    const diff = Date.now() - new Date(dateString).getTime();
    const minutes = Math.floor(diff / 60000);

    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes} min ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hr ago`;

    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? "s" : ""} ago`;
  }

  function getStatusColor(status: Task["status"]) {
    switch (status) {
      case "completed":
        return "bg-success/20 text-success border-success/30";
      case "running":
        return "bg-warning/20 text-warning border-warning/30";
      case "failed":
        return "bg-destructive/20 text-destructive border-destructive/30";
      default:
        return "bg-muted text-muted-foreground";
    }
  }

  const statsUI = [
    { label: "Total Workflows", value: stats?.workflows ?? 0, icon: Workflow },
    { label: "Total Tasks", value: stats?.tasks ?? 0, icon: ListChecks },
    { label: "Running Tasks", value: stats?.runningTasks ?? 0, icon: Activity },
    { label: "Active Agents", value: stats?.agents ?? 0, icon: Bot },
    { label: "Schedules", value: stats?.schedules ?? 0, icon: Calendar },
  ];

  /* -----------------------------
     UI
  ------------------------------ */
  return (
    <div className="flex min-h-screen">
      <AppSidebar />

      <main
        className="flex-1 transition-[padding] duration-300"
        style={{ paddingLeft: "var(--sidebar-width, 256px)" }}
      >
        <div className="p-8">
          <div className="mb-12">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent">
              Dashboard
            </h1>
            <p className="mt-3 text-base text-muted-foreground">
              Real-time overview of your AI automation platform
            </p>
          </div>
          <>
            {/* Stats */}
            <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
              {stats
                ? statsUI.map((stat) => {
                    const trends = {
                      "Total Workflows": { value: 12, direction: "up" as const },
                      "Total Tasks": { value: 8, direction: "up" as const },
                      "Running Tasks": { value: 3, direction: "down" as const },
                      "Active Agents": { value: 5, direction: "up" as const },
                      "Schedules": { value: 2, direction: "down" as const },
                    };
                    return (
                      <StatCard
                        key={stat.label}
                        label={stat.label}
                        value={stat.value}
                        icon={<stat.icon className="size-6" />}
                        trend={trends[stat.label as keyof typeof trends]}
                        color={stat.label === "Running Tasks" ? "warning" : stat.label === "Total Tasks" ? "primary" : "primary"}
                      />
                    );
                  })
                : Array.from({ length: 5 }).map((_, i) => (
                    <StatSkeleton key={i} />
                  ))}
            </div>

            {/* Recent Activity */}
            <GlassCard glow="accent" hoverable={false}>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-foreground">Live Activity Feed</h2>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-success animate-pulse-glow" />
                  <span className="text-xs text-muted-foreground">Live</span>
                </div>
              </div>

              <div className="space-y-3">
                {tasksLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <ActivitySkeleton key={i} />
                  ))
                ) : recentTasks.length > 0 ? (
                  recentTasks.map((task) => (
                    <div
                      key={task._id}
                      className="flex items-center justify-between rounded-lg bg-card/50 p-4 hover:bg-card/80 transition-colors duration-300 border border-border/30 hover:border-primary/30"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <StatusIndicator
                          status={task.status as any}
                          size="md"
                        />

                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate">{task.name}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {task.metadata?.runningBy ?? "Unknown Agent"}
                          </p>
                        </div>
                      </div>

                      <span className="text-xs text-muted-foreground ml-4 whitespace-nowrap">
                        {timeAgo(task.startedAt)}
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
          </>
        </div>
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AuthGuard>
      <DashboardPageInner />
    </AuthGuard>
  );
}
