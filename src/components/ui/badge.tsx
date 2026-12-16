import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-[4px] border px-2 py-0.5 text-[11px] font-bold transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-[#E0F4FD] text-[#0369A1]',
        success: 'border-[#BBF7D0] bg-[#DCFCE7] text-[#166534]',
        warning: 'border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]',
        danger: 'border-red-200 bg-red-50 text-red-700',
        dark: 'border-transparent bg-[#0B0D10] text-white',
        outline: 'border-[#E2E8F0] bg-white text-[#52606D]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}
