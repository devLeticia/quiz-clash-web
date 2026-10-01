import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { Slot } from 'radix-ui'

const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center font-sans font-semibold whitespace-nowrap transition-colors duration-300 outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/30 disabled:pointer-events-none',
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground disabled:bg-disabled disabled:text-disabled-ink',
        outline: 'border border-line-strong bg-transparent text-ink hover:bg-surface',
      },
      size: {
        cta: 'min-h-[62px] w-full rounded-[14px] text-[19px]',
        lg: 'min-h-[60px] w-full rounded-xl text-[19px]',
        md: 'min-h-[52px] w-full rounded-xl text-[15px]',
        sm: 'min-h-[46px] flex-1 rounded-[11px] text-[13px]',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'cta',
    },
  },
)

function Button({
  className,
  variant = 'default',
  size = 'cta',
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : 'button'

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button }
