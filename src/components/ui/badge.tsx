import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-[12px] px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[rgba(108,248,187,0.4)] text-[#00714D]",
        secondary: "bg-[#EAEDFF] text-[#444653]",
        amber: "bg-amber-100 text-amber-800",
        destructive: "bg-red-100 text-red-700",
        blue: "bg-[#DAE2FD] text-[#00288E]",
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

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export function getStatusBadgeVariant(
  status: string
): "default" | "amber" | "destructive" | "blue" | "secondary" {
  switch (status) {
    case "Disetujui":
    case "Tersedia":
    case "Baik":
    case "baik":
      return "default";
    case "Menunggu":
    case "Perlu Perawatan":
    case "Dipinjam":
      return "amber";
    case "Ditolak":
    case "Rusak":
    case "rusak":
    case "Tidak Tersedia":
      return "destructive";
    case "Selesai":
      return "blue";
    default:
      return "secondary";
  }
}
