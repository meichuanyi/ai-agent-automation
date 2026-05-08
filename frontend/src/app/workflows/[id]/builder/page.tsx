"use client";

import { useParams, useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import { useState } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { Card } from "@/components/ui/card";
import { AuthGuard } from "@/components/auth/auth-guard";
import { useAssistantContext } from "@/context/assistant-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import VisualBuilder from "@/components/workflow/visual-builder";
import { Textarea } from "@/components/ui/textarea";
import { useEffect } from "react";
import { Save, Play, Plus, Trash2, ArrowLeft, Sparkles, Zap, Globe, Clock, FileText, GitBranch, ToggleLeft } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AnimatePresence, motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { apiUrl } from "@/lib/api";

/* ---------------- TYPES ---------------- */

type StepType =
  | "LLM"
  | "HTTP"
  | "Delay"
  | "Tool"
  | "Document"
  | "Condition"
  | "Switch";
type ToolType = "email" | "file" | "browser";

type WorkflowStep = {
  id: string;
  type: StepType;
  name: string;

  position?: {
    x: number;
    y: number;
  };

  // LLM
  useMemory?: boolean;
  memoryTopK?: number;
  prompt?: string;

  // HTTP
  url?: string;
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: string;

  // Delay
  delay?: number;

  // 🔥 Tool
  tool?: ToolType;

  // Email
  to?: string;
  subject?: string;
  text?: string;
  html?: string;

  // File
  action?: string;
  path?: string;
  content?: string;

  // Browser
  code?: string;

  // Document RAG
  documentId?: string;
  query?: string;
  topK?: number;

  // CONDITION (NEW SYSTEM)
  conditionType?: "boolean" | "sentiment" | "contains";
  operator?: string;
  value?: string;

  trueTarget?: string;
  falseTarget?: string;

  // SWITCH
  cases?: {
    value: string; // what to match
    target: string; // stepId
  }[];

  defaultTarget?: string;
};

type BackendStep = {
  name: string;
  stepId: string;
  type: "LLM" | "HTTP" | "Delay" | "Tool";

  prompt?: string;

  url?: string;
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: string;

  seconds?: number;
};

type WorkflowResponse = {
  _id: string;
  name: string;
  metadata?: {
    steps?: BackendStep[];
    edges?: any[];
  };
};

type BackendStepType = "llm" | "http" | "delay" | "tool";

type BackendStepPayload = {
  stepId: string;
  name: string;
  type: BackendStepType;

  prompt?: string;
  seconds?: number;

  method?: "GET" | "POST" | "PUT" | "DELETE";
  url?: string;
  body?: string;
};

/* ---------------- UTILS ---------------- */

function getTypeColor(type: StepType) {
  switch (type) {
    case "LLM":
      return "bg-primary/15 text-primary border-primary/40";
    case "HTTP":
      return "bg-status-running/15 text-status-running border-status-running/40";
    case "Delay":
      return "bg-accent/15 text-accent border-accent/40";
    case "Tool":
      return "bg-status-success/15 text-status-success border-status-success/40";
    case "Document":
      return "bg-status-pending/15 text-status-pending border-status-pending/40";
    case "Condition":
      return "bg-accent/15 text-accent border-accent/40";
    case "Switch":
      return "bg-status-running/15 text-status-running border-status-running/40";
    default:
      return "bg-muted text-muted-foreground";
  }
}

function getTypeIcon(type: StepType) {
  switch (type) {
    case "LLM":
      return Sparkles;
    case "HTTP":
      return Globe;
    case "Delay":
      return Clock;
    case "Tool":
      return Zap;
    case "Document":
      return FileText;
    case "Condition":
      return ToggleLeft;
    case "Switch":
      return GitBranch;
    default:
      return Zap;
  }
}

function summarizeStep(step: WorkflowStep) {
  switch (step.type) {
    /* ---------- LLM ---------- */
    case "LLM":
      return step.prompt
        ? `Prompt: ${step.prompt.slice(0, 120)}${
            step.prompt.length > 120 ? "…" : ""
          }`
        : "No prompt configured";

    /* ---------- HTTP ---------- */
    case "HTTP": {
      const method = step.method ?? "GET";
      const url = step.url?.trim() || "❌ not set";
      const body = step.body?.trim();

      let bodyStatus = "none";

      if (body) {
        try {
          JSON.parse(body);
          bodyStatus = "valid JSON";
        } catch {
          bodyStatus = "invalid JSON";
        }
      }

      return [`Method: ${method}`, `URL: ${url}`, `Body: ${bodyStatus}`].join(
        " | ",
      );
    }

    /* ---------- DELAY ---------- */
    case "Delay":
      return `Delay for ${step.delay ?? 0} seconds`;

    /* ---------- DOCUMENT QUERY ---------- */
    case "Document":
      return step.query
        ? `Query: ${step.query.slice(0, 120)}${
            step.query.length > 120 ? "…" : ""
          }`
        : "No query configured";

    /* ---------- TOOL ---------- */
    case "Tool": {
      if (!step.tool) return "Tool not selected";

      /* EMAIL TOOL */
      if (step.tool === "email") {
        const to = step.to || "❌ no recipient";
        const subject = step.subject || "no subject";

        return `Email → ${to} | Subject: ${subject}`;
      }

      /* FILE TOOL */
      if (step.tool === "file") {
        const action = step.action || "action";
        const path = step.path || "❌ path not set";

        return `File ${action} | Path: ${path}`;
      }

      /* BROWSER TOOL */
      if (step.tool === "browser") {
        const action = step.action || "action";
        const url = step.url || "❌ url not set";

        return `Browser ${action} | URL: ${url}`;
      }

      return "Tool execution step";
    }

    default:
      return "Unknown step";
  }
}

/* ---------------- PAGE ---------------- */

export default function WorkflowBuilderPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [steps, setSteps] = useState<WorkflowStep[]>([]);
  const [workflowName, setWorkflowName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState<any[]>([]);
  const [builderMode, setBuilderMode] = useState<"list" | "visual">("list");
  const { addToast } = useToast();
  const [edges, setEdges] = useState<any[]>([]);
  const { setContext, clearContext } = useAssistantContext();

  async function fetchWorkflow() {
    try {
      const res = await fetch(apiUrl(`/workflows/${id}`), {
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });

      const data = await res.json();
      if (!data.ok) return;

      const workflow: WorkflowResponse = data.workflow;
      setWorkflowName(workflow.name);

      const backendSteps = workflow.metadata?.steps ?? [];
      const backendEdges = (workflow.metadata?.edges ?? []).map((e: any) => ({
        ...e,
        id: e.id || crypto.randomUUID(),
        label: e.label || e.caseValue || e.condition?.toUpperCase() || "",
      }));
      setEdges(backendEdges);

      // 🔄 normalize backend steps → builder steps
      const normalizedSteps: WorkflowStep[] = backendSteps.map((s) => ({
        id: s.stepId,
        name: s.name,
        type:
          s.type === "delay"
            ? "Delay"
            : s.type === "http"
              ? "HTTP"
              : s.type === "condition"
                ? "Condition"
                : s.type === "switch"
                  ? "Switch"
                  : s.type === "document_query"
                    ? "Document"
                    : s.type === "file" ||
                        s.type === "email" ||
                        s.type === "browser"
                      ? "Tool"
                      : "LLM",

        position: (s as any).position || { x: 0, y: 0 },

        // LLM
        useMemory: (s as any).useMemory ?? false,
        memoryTopK: (s as any).memoryTopK ?? 5,
        prompt: s.prompt ?? "",

        // HTTP
        url: s.url ?? "",
        method: s.method ?? "GET",
        body: s.body ?? "",

        // Delay
        delay: s.type === "delay" ? (s.seconds ?? 0) : 0,

        // 🔥 TOOL FIELDS
        tool:
          s.type === "file" || s.type === "email" || s.type === "browser"
            ? (s.type as ToolType)
            : undefined,
        to: (s as any).to ?? "",
        subject: (s as any).subject ?? "",
        text: (s as any).text ?? "",
        html: (s as any).html ?? "",
        action: (s as any).action ?? "",
        path: (s as any).path ?? "",
        content: (s as any).content ?? "",
        code: (s as any).code ?? "",

        // Document
        documentId: (s as any).documentId ?? "",
        query: (s as any).query ?? "",
        topK: (s as any).topK ?? 4,

        // CONDITION
        conditionType: (s as any).conditionType ?? "",
        operator: (s as any).operator ?? "",
        value: (s as any).value ?? "",

        trueTarget: (s as any).trueTarget ?? "",
        falseTarget: (s as any).falseTarget ?? "",

        // SWITCH
        cases: (s as any).cases ?? [],
        defaultTarget: (s as any).defaultTarget ?? "",
      }));

      setSteps(normalizedSteps);
    } catch (err) {
      console.error("Failed to load workflow", err);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    fetchWorkflow();
  }, [id]);

  useEffect(() => {
    if (!id) return;

    setContext({
      page: "workflow-builder",
      workflowId: id,
      workflowName: workflowName ?? undefined,
      status: "editing",

      builderSteps: steps
        .filter(
          (s) =>
            s.type === "LLM" ||
            s.type === "HTTP" ||
            s.type === "Tool" ||
            s.type === "Delay",
        )
        .map((s) => ({
          id: s.id,
          name: s.name,
          type: s.type as "LLM" | "HTTP" | "Tool" | "Delay",
          summary: summarizeStep(s),
        })),
    });

    return () => {
      clearContext();
    };
  }, [id, workflowName, steps.length]);

  useEffect(() => {
    async function fetchDocs() {
      try {
        const res = await fetch(apiUrl("/documents"), {
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
        });

        const data = await res.json();

        if (data.ok) {
          setDocuments(data.documents || []);
        }
      } catch (err) {
        console.error("Failed to fetch documents", err);
      }
    }

    fetchDocs();
  }, []);

  function addStep() {
    setSteps((prev) => [
      ...prev,
      {
        id: uuidv4(),
        type: "LLM",
        name: "New Step",
        prompt: "",
      },
    ]);
  }

  function enrichStepsWithEdges(steps: WorkflowStep[], edges: any[]) {
    return steps.map((step) => {
      // 🔀 SWITCH NODE
      if (step.type === "Switch") {
        const outgoing = edges.filter((e) => e.source === step.id);

        const cases = outgoing
          .filter((e) => e.caseValue)
          .map((e) => ({
            value: e.caseValue,
            target: e.target,
          }));

        const fallback = outgoing.find((e) => !e.caseValue);

        return {
          ...step,
          cases,
          defaultTarget: fallback?.target,
        };
      }

      // 🔁 CONDITION NODE
      if (step.type === "Condition") {
        const trueEdge = edges.find(
          (e) => e.source === step.id && e.condition === "true",
        );

        const falseEdge = edges.find(
          (e) => e.source === step.id && e.condition === "false",
        );

        return {
          ...step,
          trueTarget: trueEdge?.target,
          falseTarget: falseEdge?.target,
        };
      }

      return step;
    });
  }

  async function saveWorkflow() {
    try {
      const enrichedSteps = enrichStepsWithEdges(steps, edges);

      const backendSteps = enrichedSteps.map((s) => {
        // ----- LLM -----
        if (s.type === "LLM") {
          return {
            stepId: s.id,
            name: s.name,
            position: s.position,
            type: "llm",
            prompt: s.prompt ?? "",
            useMemory: s.useMemory ?? false,
            memoryTopK: s.memoryTopK ?? 5,
          };
        }

        // ----- Delay -----
        if (s.type === "Delay") {
          return {
            stepId: s.id,
            name: s.name,
            position: s.position,
            type: "delay",
            seconds: s.delay ?? 0,
          };
        }

        // ----- HTTP -----
        if (s.type === "HTTP") {
          return {
            stepId: s.id,
            name: s.name,
            position: s.position,
            type: "http",
            method: s.method ?? "GET",
            url: s.url ?? "",
            body: s.body ?? "",
          };
        }

        if (s.type === "Document") {
          return {
            stepId: s.id,
            name: s.name,
            position: s.position,
            type: "document_query",
            documentId: s.documentId,
            query: s.query,
            topK: s.topK ?? 4,
          };
        }

        if (s.type === "Condition") {
          return {
            stepId: s.id,
            name: s.name,
            position: s.position,
            type: "condition",
            conditionType: s.conditionType,
            operator: s.operator,
            value: s.value,
            trueTarget: s.trueTarget,
            falseTarget: s.falseTarget,
          };
        }

        // ----- SWITCH -----
        if (s.type === "Switch") {
          return {
            stepId: s.id,
            name: s.name,
            position: s.position,
            type: "switch",
          };
        }

        // ----- TOOL (convert to real executor type) -----
        if (s.type === "Tool" && s.tool) {
          // 🔥 convert tool → actual executor type
          const toolType = s.tool.toLowerCase();
          // expected: "file" | "email" | "browser"

          const base: any = {
            stepId: s.id,
            name: s.name,
            position: s.position,
            type: toolType,
          };

          // ----- FILE -----
          if (toolType === "file") {
            return {
              ...base,
              action: s.action ?? "read",
              path: s.path ?? "",
              content: s.content ?? "",
            };
          }

          // ----- EMAIL -----
          if (toolType === "email") {
            return {
              ...base,
              to: s.to ?? "",
              subject: s.subject ?? "",
              text: s.text ?? "",
              html: s.html ?? "",
            };
          }

          // ----- BROWSER -----
          if (toolType === "browser") {
            return {
              ...base,
              action: s.action ?? "screenshot",
              url: s.url ?? "",
              code: s.code ?? "",
            };
          }

          // fallback safety
          return base;
        }

        // fallback (should never hit)
        return {
          stepId: s.id,
          name: s.name,
          position: s.position,
          type: "unknown" as any,
        };
      });

      const res = await fetch(apiUrl(`/workflows/${id}/steps`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
        body: JSON.stringify({
          steps: backendSteps,
          edges: edges,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to save workflow");
      }

      addToast({
        type: "success",
        title: "Workflow saved",
        description: "Your workflow steps were updated successfully",
      });
    } catch (err) {
      console.error("Save workflow failed:", err);
      addToast({
        type: "error",
        title: "Failed to save workflow",
        description: "Something went wrong. Try again.",
      });
    }
  }

  function removeStep(stepId: string) {
    setSteps((prev) => prev.filter((s) => s.id !== stepId));
  }

  function updateStep(stepId: string, patch: Partial<WorkflowStep>) {
    setSteps((prev) =>
      prev.map((s) => (s.id === stepId ? { ...s, ...patch } : s)),
    );
  }
  if (loading) {
    return (
      <div className="flex min-h-screen bg-background">
        <AppSidebar />
        <main className="flex-1 p-8" style={{ paddingLeft: "var(--sidebar-width, 260px)" }}>
          <div className="glass-card-solid p-8 max-w-3xl mx-auto">
            <div className="flex items-center gap-4">
              <div className="size-10 rounded-xl animate-shimmer" />
              <div className="space-y-2 flex-1">
                <div className="h-6 w-48 rounded animate-shimmer" />
                <div className="h-4 w-32 rounded animate-shimmer" />
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }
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
                <div className="flex items-center gap-4">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => router.push(`/workflows/${id}`)}
                    className="shrink-0"
                  >
                    <ArrowLeft className="size-5" />
                  </Button>
                  
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
                        <Sparkles className="size-5 text-primary" />
                      </div>
                      <div>
                        <h1 className="text-xl font-bold tracking-tight">
                          {workflowName || "Workflow Builder"}
                        </h1>
                        <p className="text-xs text-muted-foreground font-mono">
                          {id}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center rounded-lg border border-border bg-surface-1 p-1">
                    <Button
                      variant={builderMode === "list" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setBuilderMode("list")}
                      className="h-7 px-3 text-xs"
                    >
                      Steps
                    </Button>
                    <Button
                      variant={builderMode === "visual" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setBuilderMode("visual")}
                      className="h-7 px-3 text-xs"
                    >
                      Visual
                    </Button>
                  </div>

                  <Button variant="outline" size="sm" className="gap-2">
                    <Save className="size-4" />
                    Draft
                  </Button>
                  <Button size="sm" onClick={saveWorkflow} className="gap-2">
                    <Play className="size-4" />
                    Save
                  </Button>
                </div>
              </div>
            </div>

            {/* Steps */}

            {builderMode === "visual" && (
              <VisualBuilder
                steps={steps}
                setSteps={setSteps}
                edges={edges}
                onEdgesChange={(updatedEdges) => {
                  setEdges(updatedEdges);
                }}
              />
            )}

            {builderMode === "list" && (
              <div className="mx-auto max-w-3xl space-y-4">
                <AnimatePresence initial={false}>
                  {steps.map((step, index) => {
                    const TypeIcon = getTypeIcon(step.type);
                    return (
                    <motion.div
                      key={step.id}
                      layout
                      initial={{ opacity: 0, y: 12, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -12, scale: 0.98 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                    >
                      <div
                        className="glass-card-solid p-6 hover:border-primary/30 transition-all duration-300"
                        onClick={() => {
                          const validStepType = (
                            ["LLM", "HTTP", "Tool", "Delay"].includes(step.type)
                              ? step.type
                              : "LLM"
                          ) as "LLM" | "HTTP" | "Tool" | "Delay";
                          setContext({
                            page: "workflow-builder",
                            workflowId: id,
                            workflowName: workflowName ?? undefined,
                            status: "editing",

                            builderSteps: steps
                              .filter(
                                (s) =>
                                  s.type === "LLM" ||
                                  s.type === "HTTP" ||
                                  s.type === "Tool" ||
                                  s.type === "Delay",
                              )
                              .map((s) => ({
                                id: s.id,
                                name: s.name,
                                type: s.type as
                                  | "LLM"
                                  | "HTTP"
                                  | "Delay"
                                  | "Tool",
                                summary: summarizeStep(s),
                              })),
                            stepId: step.id,
                            stepName: step.name,
                            stepType: validStepType,
                            stepDescription: summarizeStep(step),
                          });
                        }}
                      >
                        <div className="mb-5 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`flex size-10 items-center justify-center rounded-xl ${getTypeColor(step.type).split(' ')[0]}`}>
                              <TypeIcon className={`size-5 ${getTypeColor(step.type).split(' ')[1]}`} />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground font-mono">
                                  Step {index + 1}
                                </span>
                                <Badge
                                  variant="outline"
                                  className={`text-[10px] uppercase tracking-wider ${getTypeColor(step.type)}`}
                                >
                                  {step.type}
                                </Badge>
                              </div>
                              <p className="text-sm font-medium mt-0.5">{step.name}</p>
                            </div>
                          </div>

                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeStep(step.id);
                            }}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>

                        <div className="space-y-4 pt-4 border-t border-border/50">
                          <div className="grid grid-cols-2 gap-4">
                            {/* Step Type */}
                            <div>
                              <Label className="text-xs text-muted-foreground">Step Type</Label>
                              <Select
                                value={step.type}
                                onValueChange={(v) =>
                                  updateStep(step.id, {
                                    type: v as StepType,
                                  })
                                }
                              >
                                <SelectTrigger className="mt-1.5 bg-surface-1">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="LLM">LLM</SelectItem>
                                  <SelectItem value="HTTP">HTTP Request</SelectItem>
                                  <SelectItem value="Delay">Delay</SelectItem>
                                  <SelectItem value="Tool">Tool</SelectItem>
                                  <SelectItem value="Document">Document Query</SelectItem>
                                  <SelectItem value="Condition">Condition</SelectItem>
                                  <SelectItem value="Switch">Switch</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            {/* Step Name */}
                            <div>
                              <Label className="text-xs text-muted-foreground">Step Name</Label>
                              <Input
                                className="mt-1.5 bg-surface-1"
                                value={step.name}
                                onChange={(e) =>
                                  updateStep(step.id, {
                                    name: e.target.value,
                                  })
                                }
                              />
                            </div>
                          </div>

                          {/* Tools */}
                          {step.type === "Tool" && (
                            <>
                              <div>
                                <Label>Tool</Label>
                                <Select
                                  value={step.tool}
                                  onValueChange={(v) =>
                                    updateStep(step.id, { tool: v as any })
                                  }
                                >
                                  <SelectTrigger className="mt-1.5">
                                    <SelectValue placeholder="Select tool" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="email">Email</SelectItem>
                                    <SelectItem value="file">File</SelectItem>
                                    <SelectItem value="browser">
                                      Browser
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>

                              {step.tool === "email" && (
                                <>
                                  <div>
                                    <Label>To</Label>
                                    <Input
                                      className="mt-1.5"
                                      value={step.to ?? ""}
                                      onChange={(e) =>
                                        updateStep(step.id, {
                                          to: e.target.value,
                                        })
                                      }
                                    />
                                  </div>

                                  <div>
                                    <Label>Subject</Label>
                                    <Input
                                      className="mt-1.5"
                                      value={step.subject ?? ""}
                                      onChange={(e) =>
                                        updateStep(step.id, {
                                          subject: e.target.value,
                                        })
                                      }
                                    />
                                  </div>

                                  <div>
                                    <Label>Text</Label>
                                    <Textarea
                                      className="mt-1.5"
                                      value={step.text ?? ""}
                                      onChange={(e) =>
                                        updateStep(step.id, {
                                          text: e.target.value,
                                        })
                                      }
                                    />
                                  </div>
                                </>
                              )}

                              {step.tool === "file" && (
                                <>
                                  <div>
                                    <Label>Action</Label>
                                    <Select
                                      value={step.action}
                                      onValueChange={(v) =>
                                        updateStep(step.id, { action: v })
                                      }
                                    >
                                      <SelectTrigger className="mt-1.5">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="write">
                                          Write
                                        </SelectItem>
                                        <SelectItem value="append">
                                          Append
                                        </SelectItem>
                                        <SelectItem value="read">
                                          Read
                                        </SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>

                                  <div>
                                    <Label>Path</Label>
                                    <Input
                                      className="mt-1.5"
                                      value={step.path ?? ""}
                                      onChange={(e) =>
                                        updateStep(step.id, {
                                          path: e.target.value,
                                        })
                                      }
                                    />
                                  </div>

                                  {step.action !== "read" && (
                                    <div>
                                      <Label>Content</Label>
                                      <Textarea
                                        className="mt-1.5"
                                        value={step.content ?? ""}
                                        onChange={(e) =>
                                          updateStep(step.id, {
                                            content: e.target.value,
                                          })
                                        }
                                      />
                                    </div>
                                  )}
                                </>
                              )}

                              {step.tool === "browser" && (
                                <>
                                  <div>
                                    <Label>Action</Label>
                                    <Select
                                      value={step.action}
                                      onValueChange={(v) =>
                                        updateStep(step.id, { action: v })
                                      }
                                    >
                                      <SelectTrigger className="mt-1.5">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="screenshot">
                                          Screenshot
                                        </SelectItem>
                                        <SelectItem value="evaluate">
                                          Evaluate
                                        </SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>

                                  <div>
                                    <Label>URL</Label>
                                    <Input
                                      className="mt-1.5"
                                      value={step.url ?? ""}
                                      onChange={(e) =>
                                        updateStep(step.id, {
                                          url: e.target.value,
                                        })
                                      }
                                    />
                                  </div>

                                  {step.action === "evaluate" && (
                                    <div>
                                      <Label>Code</Label>
                                      <Textarea
                                        className="mt-1.5 font-mono text-sm"
                                        value={step.code ?? ""}
                                        onChange={(e) =>
                                          updateStep(step.id, {
                                            code: e.target.value,
                                          })
                                        }
                                      />
                                    </div>
                                  )}
                                </>
                              )}
                            </>
                          )}

                          {/* LLM */}
                          {step.type === "LLM" && (
                            <>
                              <div>
                                <Label>Prompt</Label>
                                <Textarea
                                  className="mt-1.5 min-h-[100px] font-mono text-sm"
                                  value={step.prompt ?? ""}
                                  onChange={(e) =>
                                    updateStep(step.id, {
                                      prompt: e.target.value,
                                    })
                                  }
                                />
                              </div>

                              {/* 🔥 Advanced Options */}
                              <div className="mt-4 rounded-lg border border-muted p-4">
                                <p className="text-sm font-semibold mb-3">
                                  Advanced Options
                                </p>

                                <div className="flex items-center justify-between">
                                  <Label className="cursor-pointer">
                                    Use Agent Memory
                                  </Label>

                                  <input
                                    type="checkbox"
                                    checked={step.useMemory ?? false}
                                    onChange={(e) =>
                                      updateStep(step.id, {
                                        useMemory: e.target.checked,
                                      })
                                    }
                                  />
                                </div>

                                {step.useMemory && (
                                  <div className="mt-3">
                                    <Label>Memory Top K</Label>
                                    <Input
                                      type="number"
                                      className="mt-1.5"
                                      value={step.memoryTopK ?? 5}
                                      onChange={(e) =>
                                        updateStep(step.id, {
                                          memoryTopK: Number(e.target.value),
                                        })
                                      }
                                    />
                                  </div>
                                )}
                              </div>
                            </>
                          )}

                          {/* HTTP */}
                          {step.type === "HTTP" && (
                            <>
                              <div>
                                <Label>Method</Label>
                                <Select
                                  value={step.method}
                                  onValueChange={(v) =>
                                    updateStep(step.id, {
                                      method: v as any,
                                    })
                                  }
                                >
                                  <SelectTrigger className="mt-1.5">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="GET">GET</SelectItem>
                                    <SelectItem value="POST">POST</SelectItem>
                                    <SelectItem value="PUT">PUT</SelectItem>
                                    <SelectItem value="DELETE">
                                      DELETE
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>

                              <div>
                                <Label>URL</Label>
                                <Input
                                  className="mt-1.5"
                                  value={step.url ?? ""}
                                  onChange={(e) =>
                                    updateStep(step.id, {
                                      url: e.target.value,
                                    })
                                  }
                                />
                              </div>
                              <div>
                                <Label>Body (JSON)</Label>
                                <Textarea
                                  className="mt-1.5 min-h-[100px] font-mono text-sm"
                                  value={step.body ?? ""}
                                  onChange={(e) =>
                                    updateStep(step.id, {
                                      body: e.target.value,
                                    })
                                  }
                                />
                              </div>
                            </>
                          )}

                          {/* DOCUMENT */}
                          {step.type === "Document" && (
                            <>
                              <div>
                                <Label>Document</Label>
                                <Select
                                  value={step.documentId}
                                  onValueChange={(v) =>
                                    updateStep(step.id, { documentId: v })
                                  }
                                >
                                  <SelectTrigger className="mt-1.5">
                                    <SelectValue placeholder="Select document" />
                                  </SelectTrigger>

                                  <SelectContent>
                                    {documents.map((doc) => (
                                      <SelectItem key={doc._id} value={doc._id}>
                                        {doc.title || "Untitled"}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              <div>
                                <Label>Query</Label>
                                <Textarea
                                  className="mt-1.5 min-h-[100px]"
                                  value={step.query ?? ""}
                                  onChange={(e) =>
                                    updateStep(step.id, {
                                      query: e.target.value,
                                    })
                                  }
                                />
                              </div>

                              <div>
                                <Label>Top K Chunks</Label>
                                <Input
                                  type="number"
                                  className="mt-1.5"
                                  value={step.topK ?? 4}
                                  onChange={(e) =>
                                    updateStep(step.id, {
                                      topK: Number(e.target.value),
                                    })
                                  }
                                />
                              </div>
                            </>
                          )}

                          {/* Delay */}
                          {step.type === "Delay" && (
                            <div>
                              <Label>Delay (seconds)</Label>
                              <Input
                                type="number"
                                className="mt-1.5"
                                value={step.delay ?? 0}
                                onChange={(e) =>
                                  updateStep(step.id, {
                                    delay: Number(e.target.value),
                                  })
                                }
                              />
                            </div>
                          )}

                          {/* CONDITION */}
                          {step.type === "Condition" && (
                            <>
                              <div>
                                <Label>Condition Type</Label>
                                <Select
                                  value={step.conditionType}
                                  onValueChange={(v) =>
                                    updateStep(step.id, {
                                      conditionType: v as any,
                                    })
                                  }
                                >
                                  <SelectTrigger className="mt-1.5">
                                    <SelectValue placeholder="Select type" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="boolean">
                                      Boolean
                                    </SelectItem>
                                    <SelectItem value="sentiment">
                                      Sentiment
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>

                              <div>
                                <Label>Operator</Label>
                                <Select
                                  value={step.operator}
                                  onValueChange={(v) =>
                                    updateStep(step.id, { operator: v as any })
                                  }
                                >
                                  <SelectTrigger className="mt-1.5">
                                    <SelectValue placeholder="Select operator" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {step.conditionType === "boolean" && (
                                      <>
                                        <SelectItem value="isTrue">
                                          is True
                                        </SelectItem>
                                        <SelectItem value="isFalse">
                                          is False
                                        </SelectItem>
                                      </>
                                    )}

                                    {step.conditionType === "sentiment" && (
                                      <>
                                        <SelectItem value="isPositive">
                                          is Positive
                                        </SelectItem>
                                        <SelectItem value="isNegative">
                                          is Negative
                                        </SelectItem>
                                      </>
                                    )}
                                  </SelectContent>
                                </Select>
                              </div>
                            </>
                          )}
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>

                <Button
                  variant="outline"
                  className="w-full bg-transparent"
                  onClick={addStep}
                >
                  <Plus className="mr-2 size-4" />
                  Add Step
                </Button>
              </div>
            )}
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
