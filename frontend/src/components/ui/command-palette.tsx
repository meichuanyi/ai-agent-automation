"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { useRouter } from "next/navigation";

export interface CommandItem {
  id: string;
  label: string;
  shortcut?: string;
  group: string;
  icon?: React.ReactNode;
  onSelect: () => void;
}

interface CommandPaletteProps {
  items?: CommandItem[];
}

export function CommandPalette({ items = [] }: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const defaultItems: CommandItem[] = [
    {
      id: "dashboard",
      label: "Dashboard",
      group: "Navigation",
      shortcut: "⌘D",
      onSelect: () => router.push("/"),
    },
    {
      id: "workflows",
      label: "Workflows",
      group: "Navigation",
      shortcut: "⌘W",
      onSelect: () => router.push("/workflows"),
    },
    {
      id: "tasks",
      label: "Tasks",
      group: "Navigation",
      shortcut: "⌘T",
      onSelect: () => router.push("/tasks"),
    },
    {
      id: "agents",
      label: "Agents",
      group: "Navigation",
      shortcut: "⌘A",
      onSelect: () => router.push("/agents"),
    },
  ];

  const allItems = items.length > 0 ? items : defaultItems;

  const groups = Array.from(new Set(allItems.map((item) => item.group))).map(
    (group) => ({
      group,
      items: allItems.filter((item) => item.group === group),
    })
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="overflow-hidden p-0 shadow-lg border border-primary/20 glow-primary">
        <Command className="[&_[cmdk-input-wrapper]_svg]:hidden [&_[cmdk-input]]:text-base [&_[cmdk-input]]:placeholder:text-muted-foreground">
          <CommandInput placeholder="Search workflows, agents, tasks..." />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            {groups.map((g) => (
              <CommandGroup key={g.group} heading={g.group}>
                {g.items.map((item) => (
                  <CommandItem
                    key={item.id}
                    value={item.id}
                    onSelect={() => {
                      item.onSelect();
                      setOpen(false);
                    }}
                    className="cursor-pointer"
                  >
                    {item.icon && <span className="mr-2">{item.icon}</span>}
                    <span className="flex-1">{item.label}</span>
                    {item.shortcut && (
                      <span className="text-xs text-muted-foreground">
                        {item.shortcut}
                      </span>
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
