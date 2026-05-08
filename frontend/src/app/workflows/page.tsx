"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { AppSidebar } from "@/components/app-sidebar";
import { Card } from "@/components/ui/card";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { StatusIndicator } from "@/components/ui/status-indicator";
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
import { Plus, MoreVertical, Bot, ChevronDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiUrl } from "@/lib/api";

type Agent = {
  _id: string;
  name: string;
};

interface Workflow {
  _id: string;
  name: string;
  description?: string;
  status: "idle" | "running" | "failed" | "completed";
  agentId?: string;
}

type Template = {
  id: string;
  name: string;
  description: string;
  icon?: string;
  category?: string;
  stepsCount?: number;
};

function getStatusColor(status: string) {
  switch (status) {
    case "running":
      return "bg-success/20 text-success border-success/30";
    case "idle":
      return "bg-muted text-muted-foreground border-border";
    case "failed":
      return "bg-destructive/20 text-destructive border-destructive/30";
    default:
      return "bg-muted text-muted-foreground";
  }
}

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<false | "blank" | "template">(false);
  const [editingWorkflow, setEditingWorkflow] = useState<Workflow | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [agentMap, setAgentMap] = useState<Record<string, string>>({});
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

      // 🔥 build fast lookup map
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
        // alert("Failed to delete workflow");
        addToast({
          type: "error",
          title: "Failed to delete workflow",
          description:
            "There was an error deleting the workflow. Please try again.",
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
  }, [loading, workflows]);

  function getAgentName(agentId?: string | null) {
    if (!agentId) return "No agent";
    return agentMap[agentId] ?? "Unknown agent";
  }

  return (
    <AuthGuard>
      <div className="flex min-h-screen">
        <AppSidebar />

        <main
          className="flex-1 transition-[padding] duration-300"
          style={{ paddingLeft: "var(--sidebar-width, 256px)" }}
        >
          <div className="p-8">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent">
                  Workflows
                </h1>
                <p className="mt-3 text-base text-muted-foreground">
                  Design, manage, and monitor your AI automation workflows
                </p>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button>
                    <Plus className="mr-2 size-4" />
                    Create Workflow
                    <ChevronDown className="ml-2 size-4 opacity-70" />
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setOpen("blank")}>
                    Blank Workflow
                  </DropdownMenuItem>

                  <DropdownMenuItem onClick={() => setOpen("template")}>
                    Choose Template
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <p className="text-muted-foreground">Loading workflows...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {workflows.map((workflow) => (
                  <Link key={workflow._id} href={`/workflows/${workflow._id}`}>
                    <GlassCard
                      interactive
                      glow={
                        workflow.status === "running"
                          ? "primary"
                          : workflow.status === "failed"
                            ? "destructive"
                            : "accent"
                      }
                      className="h-full"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold text-foreground truncate">
                            {workflow.name}
                          </h3>
                          {workflow.description && (
                            <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                              {workflow.description}
                            </p>
                          )}
                        </div>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={(e) => e.preventDefault()}>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 ml-2"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setEditingWorkflow(workflow);
                              }}
                            >
                              Edit Details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleDeleteWorkflow(workflow._id);
                              }}
                            >
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-border/30">
                        <StatusIndicator status={workflow.status as any} size="sm" />
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Bot className="size-4" />
                          <span className="truncate">{getAgentName(workflow.agentId)}</span>
                        </div>
                      </div>
                    </GlassCard>
                  </Link>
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

/* ---------------- Modal ---------------- */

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

  /* Submit */

  async function createWorkflow(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);

    const form = e.currentTarget;

    const name = (form.elements.namedItem("name") as HTMLInputElement).value;

    const description = (
      form.elements.namedItem("description") as HTMLTextAreaElement
    ).value;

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
        description:
          "There was an error creating the workflow. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={!!mode} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Create Workflow</DialogTitle>
          <DialogDescription>
            Create a blank workflow or start from a template.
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
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Describe what this workflow does…"
                className="min-h-[100px]"
              />
            </div>

            <DialogFooter>
              <Button variant="outline" type="button" onClick={onOpenChange}>
                Cancel
              </Button>

              <Button type="submit">Create Workflow</Button>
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

function EditWorkflowModal({
  workflow,
  close,
  refresh,
}: {
  workflow: Workflow | null;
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
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit Workflow</DialogTitle>
          <DialogDescription>
            Update the workflow name and description.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>Workflow Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div>
            <Label>Description</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>

          <Button onClick={save} disabled={loading}>
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function TemplateSelector({
  refresh,
  close,
}: {
  refresh: () => void;
  close: () => void;
}) {
  const [templates, setTemplates] = useState<any[]>([]);
  const { addToast } = useToast();

  async function fetchTemplates() {
    const res = await fetch(apiUrl("/templates"), {
      headers: {
        Authorization: "Bearer " + localStorage.getItem("token"),
      },
    });

    const data = await res.json();

    if (data.ok) setTemplates(data.templates);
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

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[420px] overflow-y-auto pr-2">
      {templates.map((t) => (
        <Card
          key={t.id}
          className="p-5 hover:border-primary/40 hover:shadow-md transition cursor-pointer flex flex-col justify-between"
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-lg font-semibold">
              <span className="text-xl">{t.icon ?? "⚙️"}</span>
              {t.name}
            </div>

            <p className="text-sm text-muted-foreground line-clamp-2">
              {t.description}
            </p>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              {t.category && <Badge variant="secondary">{t.category}</Badge>}

              {t.stepsCount && <span>{t.stepsCount} steps</span>}
            </div>
          </div>

          <Button
            size="sm"
            className="mt-4 w-full"
            onClick={() => useTemplate(t.id)}
          >
            Use Template
          </Button>
        </Card>
      ))}
    </div>
  );
}
