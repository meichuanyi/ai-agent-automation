"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { AppSidebar } from "@/components/app-sidebar";
import { Badge } from "@/components/ui/badge";
import { AuthGuard } from "@/components/auth/auth-guard";
import { Button } from "@/components/ui/button";
import { useAssistantContext } from "@/context/assistant-context";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Plus, 
  MoreVertical, 
  Bot, 
  ChevronDown, 
  Workflow,
  Play,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
  Sparkles,
  Search,
  Filter
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiUrl } from "@/lib/api";
import { cn } from "@/lib/utils";

type Agent = {
  _id: string;
  name: string;
};

interface WorkflowType {
  _id: string;
  name: string;
  description?: string;
  status: "idle" | "running" | "failed" | "completed";
  agentId?: string;
  updatedAt?: string;
  steps?: unknown[];
}

/* ---------------- Status Config ---------------- */

const statusConfig = {
  idle: {
    icon: Clock,
    color: "text-status-idle",
    bg: "bg-status-idle/10",
    badge: "bg-status-idle/15 text-status-idle border-status-idle/30"
  },
  running: {
    icon: Play,
    color: "text-status-running",
    bg: "bg-status-running/10",
    badge: "bg-status-running/15 text-status-running border-status-running/30",
    glow: true
  },
  completed: {
    icon: CheckCircle2,
    color: "text-status-success",
    bg: "bg-status-success/10",
    badge: "bg-status-success/15 text-status-success border-status-success/30"
  },
  failed: {
    icon: XCircle,
    color: "text-status-error",
    bg: "bg-status-error/10",
    badge: "bg-status-error/15 text-status-error border-status-error/30"
  }
};

/* ---------------- Workflow Card ---------------- */

function WorkflowCard({ 
  workflow, 
  agentName, 
  onEdit, 
  onDelete 
}: { 
  workflow: WorkflowType; 
  agentName: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const config = statusConfig[workflow.status];
  const StatusIcon = config.icon;

  return (
    <div className="group glass-card-solid p-5 hover:border-primary/30 transition-all duration-300">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={cn(
            "flex size-10 items-center justify-center rounded-xl transition-colors",
            config.bg,
            workflow.status === "running" && "animate-pulse"
          )}>
            <Workflow className={cn("size-5", config.color)} />
          </div>
          
          <div className="flex-1 min-w-0">
            <Link
              href={`/workflows/${workflow._id}`}
              className="font-semibold text-foreground hover:text-primary transition-colors flex items-center gap-1 group/link"
            >
              {workflow.name}
              <ArrowUpRight className="size-3 opacity-0 group-hover/link:opacity-100 transition-opacity" />
            </Link>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant="outline" className={cn("text-[10px] font-medium uppercase tracking-wider", config.badge)}>
                <StatusIcon className={cn("size-3 mr-1", config.color, workflow.status === "running" && "animate-spin")} />
                {workflow.status}
              </Badge>
            </div>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <MoreVertical className="size-4" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-48">
            <Link href={`/workflows/${workflow._id}/builder`}>
              <DropdownMenuItem>
                Open Builder
              </DropdownMenuItem>
            </Link>
            <DropdownMenuItem onClick={onEdit}>
              Edit Details
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive" onClick={onDelete}>
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Description */}
      {workflow.description && (
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {workflow.description}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-border/50">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Bot className="size-3.5" />
          <span>{agentName}</span>
        </div>

        <div className="flex items-center gap-2">
          {workflow.steps && (
            <span className="text-xs text-muted-foreground">
              {workflow.steps.length} steps
            </span>
          )}
          <Link href={`/workflows/${workflow._id}/builder`}>
            <Button size="sm" variant="ghost" className="h-7 px-2 text-xs hover:bg-primary/10 hover:text-primary">
              Open
              <ArrowUpRight className="size-3 ml-1" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Running glow effect */}
      {workflow.status === "running" && (
        <div className="absolute inset-0 rounded-xl bg-status-running/5 animate-pulse pointer-events-none" />
      )}
    </div>
  );
}

/* ---------------- Empty State ---------------- */

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 mb-4">
        <Workflow className="size-8 text-primary" />
      </div>
      <h3 className="text-lg font-semibold mb-2">No workflows yet</h3>
      <p className="text-sm text-muted-foreground max-w-sm mb-6">
        Create your first workflow to start automating tasks with AI agents.
      </p>
      <Button onClick={onCreate}>
        <Plus className="size-4 mr-2" />
        Create Workflow
      </Button>
    </div>
  );
}

/* ---------------- Loading Skeleton ---------------- */

function WorkflowSkeleton() {
  return (
    <div className="glass-card-solid p-5">
      <div className="flex items-start gap-3 mb-3">
        <div className="size-10 rounded-xl animate-shimmer" />
        <div className="flex-1 space-y-2">
          <div className="h-5 w-32 rounded animate-shimmer" />
          <div className="h-4 w-16 rounded animate-shimmer" />
        </div>
      </div>
      <div className="h-4 w-full rounded animate-shimmer mb-4" />
      <div className="flex items-center justify-between pt-3 border-t border-border/50">
        <div className="h-3 w-20 rounded animate-shimmer" />
        <div className="h-7 w-16 rounded animate-shimmer" />
      </div>
    </div>
  );
}

/* ---------------- Main Page ---------------- */

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<WorkflowType[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<false | "blank" | "template">(false);
  const [editingWorkflow, setEditingWorkflow] = useState<WorkflowType | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [agentMap, setAgentMap] = useState<Record<string, string>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const { addToast } = useToast();
  const { setContext, clearContext } = useAssistantContext();

  async function fetchAgents() {
    const res = await fetch(apiUrl("/agents"), {
      headers: {
        Authorization: "Bearer " + localStorage.getItem("token"),
      },
    });

    const data = await res.json();
    if (data.ok) {
      setAgents(data.agents);

      const map: Record<string, string> = {};
      data.agents.forEach((a: Agent) => {
        map[a._id] = a.name;
      });

      setAgentMap(map);
    }
  }

  async function fetchWorkflows() {
    try {
      const res = await fetch(apiUrl("/workflows"), {
        headers: {
          Authorization: "Bearer " + (localStorage.getItem("token") ?? ""),
        },
      });

      const data = await res.json();
      setWorkflows(data.workflows || []);
    } catch (err) {
      console.error("Failed to fetch workflows:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteWorkflow(id: string) {
    const confirmed = confirm("Delete this workflow? This cannot be undone.");
    if (!confirmed) return;

    try {
      const res = await fetch(apiUrl(`/workflows/${id}`), {
        method: "DELETE",
        headers: {
          Authorization: "Bearer " + (localStorage.getItem("token") ?? ""),
        },
      });

      if (!res.ok) {
        addToast({
          type: "error",
          title: "Failed to delete workflow",
          description: "There was an error deleting the workflow. Please try again.",
        });
        return;
      }

      addToast({
        type: "success",
        title: "Workflow deleted",
        description: "Your workflow was deleted successfully.",
      });

      fetchWorkflows();
    } catch (err) {
      console.error("Delete failed:", err);
    }
  }

  useEffect(() => {
    fetchWorkflows();
  }, []);

  useEffect(() => {
    fetchAgents();
  }, []);

  useEffect(() => {
    if (loading) return;

    setContext({
      page: "workflows",
      recentActivity: workflows.slice(0, 5).map((wf) => ({
        type: "workflow",
        name: wf.name,
        description: wf.description,
        agent: getAgentName(wf.agentId) || "No agent",
        status: wf.status,
      })),
    });

    return () => {
      clearContext();
    };
  }, [loading, workflows, setContext, clearContext]);

  function getAgentName(agentId?: string | null) {
    if (!agentId) return "No agent";
    return agentMap[agentId] ?? "Unknown agent";
  }

  const filteredWorkflows = workflows.filter(wf => 
    wf.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    wf.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AuthGuard>
      <div className="flex min-h-screen bg-background">
        <AppSidebar />

        <main
          className="flex-1 transition-[padding] duration-300"
          style={{ paddingLeft: "var(--sidebar-width, 260px)" }}
        >
          <div className="absolute inset-0 bg-gradient-radial pointer-events-none" style={{ paddingLeft: "var(--sidebar-width, 260px)" }} />

          <div className="relative p-8">
            {/* Header */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
                    <Workflow className="size-5 text-primary" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight">Workflows</h1>
                    <p className="text-sm text-muted-foreground">
                      Manage your AI automation workflows
                    </p>
                  </div>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button className="gap-2">
                      <Plus className="size-4" />
                      Create Workflow
                      <ChevronDown className="size-4 opacity-70" />
                    </Button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={() => setOpen("blank")} className="gap-2">
                      <Sparkles className="size-4" />
                      Blank Workflow
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setOpen("template")} className="gap-2">
                      <Workflow className="size-4" />
                      From Template
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Search & Filter */}
              {workflows.length > 0 && (
                <div className="flex items-center gap-3 mt-6">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input
                      placeholder="Search workflows..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 bg-surface-1"
                    />
                  </div>
                  <Button variant="outline" size="icon" className="shrink-0">
                    <Filter className="size-4" />
                  </Button>
                </div>
              )}
            </div>

            {/* Content */}
            {loading ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <WorkflowSkeleton key={i} />
                ))}
              </div>
            ) : filteredWorkflows.length === 0 && searchQuery ? (
              <div className="glass-card-solid p-8 text-center">
                <p className="text-muted-foreground">No workflows match your search.</p>
              </div>
            ) : workflows.length === 0 ? (
              <div className="glass-card-solid">
                <EmptyState onCreate={() => setOpen("blank")} />
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredWorkflows.map((workflow) => (
                  <WorkflowCard
                    key={workflow._id}
                    workflow={workflow}
                    agentName={getAgentName(workflow.agentId)}
                    onEdit={() => setEditingWorkflow(workflow)}
                    onDelete={() => handleDeleteWorkflow(workflow._id)}
                  />
                ))}
              </div>
            )}
          </div>
        </main>

        <CreateWorkflowModal
          mode={open}
          onOpenChange={() => setOpen(false)}
          refresh={fetchWorkflows}
        />
        <EditWorkflowModal
          workflow={editingWorkflow}
          close={() => setEditingWorkflow(null)}
          refresh={fetchWorkflows}
        />
      </div>
    </AuthGuard>
  );
}

/* ---------------- Create Modal ---------------- */

function CreateWorkflowModal({
  mode,
  onOpenChange,
  refresh,
}: {
  mode: false | "blank" | "template";
  onOpenChange: () => void;
  refresh: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  async function createWorkflow(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const form = e.currentTarget;
    const name = (form.elements.namedItem("name") as HTMLInputElement).value;
    const description = (form.elements.namedItem("description") as HTMLTextAreaElement).value;

    try {
      const res = await fetch(apiUrl("/workflows"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + (localStorage.getItem("token") ?? ""),
        },
        body: JSON.stringify({ name, description }),
      });

      if (!res.ok) throw new Error("Failed to create workflow");

      addToast({
        type: "success",
        title: "Workflow created",
        description: "Your workflow was created successfully.",
      });

      refresh();
      form.reset();
      onOpenChange();
    } catch (err) {
      console.error("Create workflow failed", err);
      addToast({
        type: "error",
        title: "Failed to create workflow",
        description: "There was an error creating the workflow. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={!!mode} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl glass-card-solid">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
              <Workflow className="size-4 text-primary" />
            </div>
            Create Workflow
          </DialogTitle>
          <DialogDescription>
            {mode === "blank" 
              ? "Create a new workflow from scratch."
              : "Choose a template to get started quickly."}
          </DialogDescription>
        </DialogHeader>

        {mode === "blank" && (
          <form onSubmit={createWorkflow} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Workflow name</Label>
              <Input
                id="name"
                name="name"
                placeholder="e.g. Daily Report Generator"
                required
                className="bg-surface-1"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Describe what this workflow does..."
                className="min-h-[100px] bg-surface-1"
              />
            </div>

            <DialogFooter>
              <Button variant="outline" type="button" onClick={onOpenChange}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Creating..." : "Create Workflow"}
              </Button>
            </DialogFooter>
          </form>
        )}
        {mode === "template" && (
          <TemplateSelector refresh={refresh} close={onOpenChange} />
        )}
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Edit Modal ---------------- */

function EditWorkflowModal({
  workflow,
  close,
  refresh,
}: {
  workflow: WorkflowType | null;
  close: () => void;
  refresh: () => void;
}) {
  const [name, setName] = useState(workflow?.name ?? "");
  const [description, setDescription] = useState(workflow?.description ?? "");
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    if (workflow) {
      setName(workflow.name);
      setDescription(workflow.description ?? "");
    }
  }, [workflow]);

  async function save() {
    if (!workflow) return;
    setLoading(true);

    try {
      const res = await fetch(apiUrl(`/workflows/${workflow._id}`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + (localStorage.getItem("token") ?? ""),
        },
        body: JSON.stringify({ name, description }),
      });

      if (!res.ok) throw new Error("Update failed");

      addToast({
        type: "success",
        title: "Workflow updated",
      });

      refresh();
      close();
    } catch {
      addToast({
        type: "error",
        title: "Failed to update workflow",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={!!workflow} onOpenChange={close}>
      <DialogContent className="sm:max-w-xl glass-card-solid">
        <DialogHeader>
          <DialogTitle>Edit Workflow</DialogTitle>
          <DialogDescription>
            Update the workflow name and description.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Workflow Name</Label>
            <Input 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              className="bg-surface-1"
            />
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-surface-1"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button onClick={save} disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Template Selector ---------------- */

function TemplateSelector({
  refresh,
  close,
}: {
  refresh: () => void;
  close: () => void;
}) {
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  async function fetchTemplates() {
    try {
      const res = await fetch(apiUrl("/templates"), {
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });

      const data = await res.json();
      if (data.ok) setTemplates(data.templates);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTemplates();
  }, []);

  async function useTemplate(id: string) {
    const res = await fetch(apiUrl(`/templates/import/${id}`), {
      method: "POST",
      headers: {
        Authorization: "Bearer " + localStorage.getItem("token"),
      },
    });

    if (!res.ok) {
      addToast({
        type: "error",
        title: "Failed to create workflow",
      });
      return;
    }

    addToast({
      type: "success",
      title: "Workflow created from template",
    });

    refresh();
    close();
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[420px]">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="p-4 rounded-xl border border-border">
            <div className="h-5 w-32 rounded animate-shimmer mb-2" />
            <div className="h-4 w-full rounded animate-shimmer" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto scrollbar-thin pr-1">
      {templates.map((t) => (
        <div
          key={t.id}
          className="group p-4 rounded-xl border border-border bg-surface-1 hover:border-primary/40 transition-all cursor-pointer"
          onClick={() => useTemplate(t.id)}
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">{t.icon ?? "⚙️"}</span>
            <span className="font-medium text-sm">{t.name}</span>
          </div>

          <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
            {t.description}
          </p>

          <div className="flex items-center gap-2">
            {t.category && (
              <Badge variant="secondary" className="text-[10px]">
                {t.category}
              </Badge>
            )}
            {t.stepsCount && (
              <span className="text-[10px] text-muted-foreground">
                {t.stepsCount} steps
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
