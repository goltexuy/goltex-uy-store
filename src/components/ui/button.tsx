import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[6px] text-sm font-semibold transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*="size-"])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-1',
  {
    variants: {
      variant: {
        default: 'bg-[#0284C7] text-white shadow-xs hover:bg-[#0369A1]',
        celeste: 'bg-[#24B3F0] text-[#0B0D10] font-bold shadow-xs hover:bg-[#1aa3de]',
        destructive: 'bg-red-600 text-white shadow-xs hover:bg-red-700',
        outline: 'border border-[#E2E8F0] bg-white text-[#0B0D10] shadow-xs hover:bg-[#F8FAFC] hover:border-[#CBD5E1]',
        secondary: 'bg-[#F1F5F9] text-[#0B0D10] hover:bg-[#E2E8F0]',
        ghost: 'hover:bg-[#F1F5F9] text-[#52606D] hover:text-[#0B0D10]',
        link: 'text-[#0284C7] underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-[6px] px-3 text-xs',
        lg: 'h-11 rounded-[8px] px-6 text-sm',
        icon: 'size-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { buttonVariants };
