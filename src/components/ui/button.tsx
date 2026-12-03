import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[8px] text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#00288E] text-white shadow-[0_1px_2px_rgba(0,0,0,0.08)] hover:bg-[#001f70] active:scale-[0.99]",
        secondary:
          "bg-[#EAEDFF] text-[#131B2E] hover:bg-[#DAE2FD]",
        outline:
          "border border-[#E2E8F0] bg-white text-[#444653] hover:bg-[#F2F3FF] hover:text-[#00288E]",
        amber:
          "bg-[#2563EB] text-white shadow-sm hover:bg-[#1D4ED8]",
        destructive:
          "bg-red-600 text-white shadow-sm hover:bg-red-700",
        ghost: "text-[#444653] hover:bg-[#F2F3FF] hover:text-[#00288E]",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-[8px] px-3 text-xs",
        lg: "h-11 rounded-[8px] px-6 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
