import React from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  interactive?: boolean;
  glow?: "primary" | "accent" | "success" | "destructive" | "none";
  hoverable?: boolean;
}

export function GlassCard({
  children,
  interactive = false,
  glow = "none",
  hoverable = true,
  className,
  ...props
}: GlassCardProps) {
  const glowStyle =
    glow === "primary"
      ? "0 0 20px rgba(167, 107, 207, 0.3), 0 0 40px rgba(167, 107, 207, 0.15)"
      : glow === "accent"
        ? "0 0 20px rgba(88, 126, 207, 0.3), 0 0 40px rgba(88, 126, 207, 0.15)"
        : glow === "success"
          ? "0 0 20px rgba(103, 194, 58, 0.3), 0 0 40px rgba(103, 194, 58, 0.15)"
          : glow === "destructive"
            ? "0 0 20px rgba(238, 92, 123, 0.3), 0 0 40px rgba(238, 92, 123, 0.15)"
            : "none";

  return (
    <div
      className={cn(
        "glass rounded-lg p-6",
        hoverable && "glass-hover",
        interactive && "cursor-pointer",
        className
      )}
      style={{
        boxShadow: glowStyle !== "none" ? glowStyle : undefined,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export function GlassCardHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex items-center justify-between mb-4", className)} {...props} />
  );
}

export function GlassCardTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn("text-lg font-semibold text-foreground", className)} {...props} />
  );
}

export function GlassCardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("text-sm text-muted-foreground", className)} {...props} />
  );
}

export function GlassCardContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("space-y-4", className)} {...props} />;
}
