import Link from "next/link"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border text-sm font-normal whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 backdrop-blur-md",
  {
    variants: {
      variant: {
        default:
          "border-black/10 bg-white/55 text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.9)] hover:bg-white/80 hover:border-black/15 hover:shadow-[0_6px_20px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,1)]",
        outline:
          "border-black/10 bg-white/40 text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] hover:bg-white/70 hover:text-foreground aria-expanded:bg-white/70",
        secondary:
          "border-black/[0.06] bg-white/50 text-secondary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] hover:bg-white/75",
        ghost:
          "border-transparent bg-transparent shadow-none backdrop-blur-none hover:bg-black/[0.04] hover:text-foreground aria-expanded:bg-black/[0.04]",
        destructive:
          "border-destructive/20 bg-destructive/10 text-destructive hover:bg-destructive/15 focus-visible:border-destructive/30 focus-visible:ring-destructive/20",
        link: "border-transparent bg-transparent shadow-none backdrop-blur-none text-primary underline-offset-4 hover:underline",
        glass:
          "border-white/60 bg-white/45 text-foreground shadow-[0_8px_24px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,1)] hover:bg-white/65 hover:shadow-[0_12px_32px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,1)]",
        /* Pill used inside the floating navigation capsule. */
        pill: "rounded-full border-black/10 bg-white/60 text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] hover:bg-white/85 hover:scale-[1.02] active:scale-[0.98]",
      },
      size: {
        default: "h-10 gap-1.5 px-5 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        xs: "h-7 gap-1 px-2.5 text-xs has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 px-3.5 text-[0.8rem] has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-11 gap-2 px-6 has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5",
        icon: "size-10",
        "icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-11",
        hero: "h-14 gap-3 px-10 text-base leading-none hover:scale-[1.01] active:scale-[0.98]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

function ButtonLink({
  href,
  className,
  variant = "default",
  size = "default",
  children,
  ...props
}: Omit<React.ComponentProps<typeof Link>, "className"> &
  VariantProps<typeof buttonVariants> & { className?: string }) {
  return (
    <ButtonPrimitive
      data-slot="button"
      nativeButton={false}
      render={<Link href={href} {...props} />}
      className={cn(buttonVariants({ variant, size, className }))}
    >
      {children}
    </ButtonPrimitive>
  )
}

export { Button, ButtonLink, buttonVariants }
