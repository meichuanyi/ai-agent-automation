"use client";

import { useEffect } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { Badge } from "@/components/ui/badge";
import { AuthGuard } from "@/components/auth/auth-guard";
import { 
  Activity, 
  Workflow, 
  ListChecks, 
  Bot, 
  Calendar, 
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowUpRight,
  Zap
} from "lucide-react";
import { useAssistantContext } from "@/context/assistant-context";
import { useApi } from "@/hooks/useApi";
import Link from "next/link";
import { cn } from "@/lib/utils";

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
   Stat Card Component
------------------------------ */

function StatCard({ 
  label, 
  value, 
  icon: Icon, 
  trend,
  color = "primary"
}: { 
  label: string; 
  value: number; 
  icon: React.ElementType;
  trend?: number;
  color?: "primary" | "success" | "warning" | "destructive";
}) {
  const colorClasses = {
    primary: "text-primary bg-primary/10",
    success: "text-status-success bg-status-success/10",
    warning: "text-status-pending bg-status-pending/10",
    destructive: "text-status-error bg-status-error/10"
  };

  return (
    <div className="glass-card-solid p-5 group hover:border-primary/30 transition-all duration-300">
      <div className="flex items-start justify-between">
        <div className={cn("flex size-11 items-center justify-center rounded-xl", colorClasses[color])}>
          <Icon className="size-5" />
        </div>
        {trend !== undefined && (
          <div className={cn(
            "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
            trend >= 0 ? "text-status-success bg-status-success/10" : "text-status-error bg-status-error/10"
          )}>
            <TrendingUp className={cn("size-3", trend < 0 && "rotate-180")} />
            {Math.abs(trend)}%
          </div>
        )}
      </div>

      <div className="mt-4">
        <p className="text-3xl font-bold tracking-tight">{value}</p>
        <p className="mt-1 text-sm text-muted-foreground">{label}</p>
      </div>

      {/* Subtle hover glow */}
      <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
    </div>
  );
}

/* -----------------------------
   Activity Item Component
------------------------------ */

function ActivityItem({ task, timeAgo }: { task: Task; timeAgo: string }) {
  const statusConfig = {
    completed: {
      icon: CheckCircle2,
      color: "text-status-success",
      bg: "bg-status-success/10",
      badge: "bg-status-success/15 text-status-success border-status-success/30"
    },
    running: {
      icon: Loader2,
      color: "text-status-running",
      bg: "bg-status-running/10",
      badge: "bg-status-running/15 text-status-running border-status-running/30",
      animate: true
    },
    failed: {
      icon: XCircle,
      color: "text-status-error",
      bg: "bg-status-error/10",
      badge: "bg-status-error/15 text-status-error border-status-error/30"
    },
    pending: {
      icon: Clock,
      color: "text-status-pending",
      bg: "bg-status-pending/10",
      badge: "bg-status-pending/15 text-status-pending border-status-pending/30"
    }
  };

  const config = statusConfig[task.status];
  const StatusIcon = config.icon;

  return (
    <div className="group flex items-center justify-between rounded-xl border border-border bg-surface-1 p-4 hover:bg-surface-2 hover:border-border/80 transition-all duration-200">
      <div className="flex items-center gap-4">
        <div className={cn("flex size-9 items-center justify-center rounded-lg", config.bg)}>
          <StatusIcon className={cn("size-4", config.color, config.animate && "animate-spin")} />
        </div>

        <div className="flex flex-col">
          <span className="font-medium text-sm">{task.name}</span>
          <span className="text-xs text-muted-foreground">
            {task.metadata?.runningBy ?? "AI Agent"}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Badge variant="outline" className={cn("text-[10px] font-medium uppercase tracking-wider", config.badge)}>
          {task.status}
        </Badge>
        <span className="text-xs text-muted-foreground min-w-[70px] text-right">
          {timeAgo}
        </span>
      </div>
    </div>
  );
}

/* -----------------------------
   Quick Action Component
------------------------------ */

function QuickAction({ 
  href, 
  icon: Icon, 
  label, 
  description 
}: { 
  href: string; 
  icon: React.ElementType; 
  label: string; 
  description: string;
}) {
  return (
    <Link 
      href={href}
      className="group glass-card-solid p-4 flex items-center gap-4 hover:border-primary/30 transition-all duration-300"
    >
      <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
        <Icon className="size-5" />
      </div>
      <div className="flex-1">
        <p className="font-medium text-sm">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <ArrowUpRight className="size-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
    </Link>
  );
}

/* -----------------------------
   Skeletons
------------------------------ */

function StatSkeleton() {
  return (
    <div className="glass-card-solid p-5">
      <div className="h-11 w-11 rounded-xl animate-shimmer" />
      <div className="mt-4 space-y-2">
        <div className="h-8 w-20 rounded animate-shimmer" />
        <div className="h-4 w-28 rounded animate-shimmer" />
      </div>
    </div>
  );
}

function ActivitySkeleton() {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border bg-surface-1 p-4">
      <div className="flex items-center gap-4">
        <div className="size-9 rounded-lg animate-shimmer" />
        <div className="space-y-2">
          <div className="h-4 w-32 rounded animate-shimmer" />
          <div className="h-3 w-20 rounded animate-shimmer" />
        </div>
      </div>
      <div className="h-5 w-20 rounded animate-shimmer" />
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
  }, [stats, recentTasks.length, statsLoading, setContext, clearContext]);

  /* -----------------------------
     Helpers
  ------------------------------ */
  function timeAgo(dateString: string) {
    const diff = Date.now() - new Date(dateString).getTime();
    const minutes = Math.floor(diff / 60000);

    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;

    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }

  const statsUI = [
    { label: "Total Workflows", value: stats?.workflows ?? 0, icon: Workflow, color: "primary" as const },
    { label: "Total Tasks", value: stats?.tasks ?? 0, icon: ListChecks, color: "primary" as const },
    { label: "Running Tasks", value: stats?.runningTasks ?? 0, icon: Activity, color: "warning" as const },
    { label: "Active Agents", value: stats?.agents ?? 0, icon: Bot, color: "success" as const },
    { label: "Schedules", value: stats?.schedules ?? 0, icon: Calendar, color: "primary" as const },
  ];

  /* -----------------------------
     UI
  ------------------------------ */
  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />

      <main
        className="flex-1 transition-[padding] duration-300"
        style={{ paddingLeft: "var(--sidebar-width, 260px)" }}
      >
        {/* Subtle gradient background */}
        <div className="absolute inset-0 bg-gradient-radial pointer-events-none" style={{ paddingLeft: "var(--sidebar-width, 260px)" }} />

        <div className="relative p-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
                <Zap className="size-5 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
                <p className="text-sm text-muted-foreground">
                  Overview of your AI automation platform
                </p>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {stats
              ? statsUI.map((stat) => (
                  <StatCard key={stat.label} {...stat} />
                ))
              : Array.from({ length: 5 }).map((_, i) => (
                  <StatSkeleton key={i} />
                ))}
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Activity - Takes 2 columns */}
            <div className="lg:col-span-2 glass-card-solid p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10">
                    <Activity className="size-4 text-primary" />
                  </div>
                  <h2 className="text-lg font-semibold">Recent Activity</h2>
                </div>
                <Link 
                  href="/tasks" 
                  className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"
                >
                  View all
                  <ArrowUpRight className="size-3" />
                </Link>
              </div>

              <div className="space-y-3">
                {tasksLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <ActivitySkeleton key={i} />
                  ))
                ) : recentTasks.length > 0 ? (
                  recentTasks.map((task) => (
                    <ActivityItem 
                      key={task._id} 
                      task={task} 
                      timeAgo={timeAgo(task.startedAt)} 
                    />
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="flex size-12 items-center justify-center rounded-full bg-muted mb-3">
                      <Activity className="size-5 text-muted-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      No recent activity
                    </p>
                    <p className="text-xs text-muted-foreground/60 mt-1">
                      Run a workflow to see activity here
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions - Takes 1 column */}
            <div className="glass-card-solid p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="flex size-9 items-center justify-center rounded-lg bg-accent/20">
                  <Zap className="size-4 text-accent" />
                </div>
                <h2 className="text-lg font-semibold">Quick Actions</h2>
              </div>

              <div className="space-y-3">
                <QuickAction 
                  href="/workflows" 
                  icon={Workflow} 
                  label="Create Workflow" 
                  description="Build a new automation"
                />
                <QuickAction 
                  href="/agents" 
                  icon={Bot} 
                  label="Manage Agents" 
                  description="Configure AI agents"
                />
                <QuickAction 
                  href="/schedules" 
                  icon={Calendar} 
                  label="Add Schedule" 
                  description="Automate workflow runs"
                />
                <QuickAction 
                  href="/logs" 
                  icon={Activity} 
                  label="View Logs" 
                  description="Monitor executions"
                />
              </div>
            </div>
          </div>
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
