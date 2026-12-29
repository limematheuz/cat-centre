import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-accent text-[11px] font-bold transition-colors whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "border-transparent bg-brand text-surface",
        navy: "border-transparent bg-navy text-surface",
        secondary: "border-border-subtle bg-surface-alt text-navy",
        outline: "border-border-subtle bg-transparent text-navy",
        sky: "border-brand-sky-deep bg-brand-sky text-navy",
        ok: "border-ok/20 bg-ok-soft text-ok",
        warn: "border-warn/20 bg-warn-soft text-warn",
        alert: "border-alert-border bg-alert-soft text-alert",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
