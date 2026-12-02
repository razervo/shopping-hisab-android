import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-button text-sm font-semibold transition-all duration-button ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 touch-target",
  {
    variants: {
      variant: {
        default:
          "btn btn-primary",
        destructive:
          "btn bg-destructive text-destructive-foreground shadow-elevation-1 hover:bg-destructive-hover hover:shadow-elevation-2 hover:-translate-y-0.5",
        outline:
          "btn btn-outline",
        secondary:
          "btn btn-secondary",
        ghost: "btn btn-ghost",
        link: "link-button",
        success:
          "btn bg-success text-success-foreground shadow-elevation-1 hover:bg-success/90 hover:shadow-elevation-2 hover:-translate-y-0.5",
        accent:
          "btn btn-accent",
        glass:
          "btn btn-glass",
        "gradient-primary":
          "btn btn-gradient-primary",
        "gradient-accent":
          "btn btn-gradient-accent",
      },
      size: {
        default: "",
        sm: "btn-sm",
        lg: "btn-lg",
        xl: "btn-xl",
        icon: "btn-icon",
        "icon-sm": "btn-icon-sm",
        "icon-lg": "btn-icon-lg",
      },
      fullWidth: {
        true: "btn-block",
        false: "",
      },
    },
    compoundVariants: [
      {
        variant: "default",
        size: "xl",
        className: "shadow-elevation-3 hover:shadow-elevation-4",
      },
      {
        variant: "destructive",
        size: "xl",
        className: "shadow-elevation-3 hover:shadow-elevation-4",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      fullWidth: false,
    },
  }
)

const Button = React.forwardRef(({ className, variant, size, fullWidth, asChild = false, isLoading = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      className={cn(buttonVariants({ variant, size, fullWidth, className }))}
      ref={ref}
      disabled={props.disabled || isLoading}
      aria-busy={isLoading}
      {...props}
    >
      {isLoading ? (
        <svg
          className="animate-spin h-4 w-4 mr-2"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      ) : (
        props.children
      )}
    </Comp>
  )
})
Button.displayName = "Button"

export { Button, buttonVariants }
