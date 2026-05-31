import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

export function Card({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-gold/15 bg-white/80 p-5 shadow-sm backdrop-blur-sm dark:bg-surface/80 dark:border-gold/20",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function StatCard({
  title,
  value,
  icon,
  className,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted">{title}</span>
        <span className="text-gold">{icon}</span>
      </div>
      <p className="text-2xl font-bold text-foreground">{value}</p>
    </Card>
  );
}
