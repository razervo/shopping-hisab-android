import * as React from "react"

import { cn } from "@/lib/utils"

const Card = React.forwardRef(({ className, variant = "default", interactive = false, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-card border bg-surface text-text-primary transition-all duration-card ease-out",
      {
        "border-border-default shadow-elevation-1": variant === "default",
        "shadow-elevation-2": variant === "elevated",
        "bg-glass-strong backdrop-blur-glass border-glass-strong shadow-glass": variant === "glass",
        "border-primary relative before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:bg-gradient-to-r before:from-primary before:to-secondary before:rounded-t-card": variant === "accent",
        "cursor-pointer hover:shadow-elevation-3 hover:-translate-y-1": interactive,
      },
      className
    )}
    {...props}
  />
))
Card.displayName = "Card"

const CardHeader = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col gap-1.5 p-6", className)}
    {...props}
  />
))
CardHeader.displayName = "CardHeader"

const CardTitle = React.forwardRef(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn("font-semibold leading-tight tracking-tight text-text-primary", className)}
    {...props}
  />
))
CardTitle.displayName = "CardTitle"

const CardDescription = React.forwardRef(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-text-secondary", className)}
    {...props}
  />
))
CardDescription.displayName = "CardDescription"

const CardContent = React.forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
))
CardContent.displayName = "CardContent"

const CardFooter = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center gap-3 flex-wrap p-6 pt-0", className)}
    {...props}
  />
))
CardFooter.displayName = "CardFooter"

const CardMedia = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("relative overflow-hidden rounded-t-card", className)}
    {...props}
  />
))
CardMedia.displayName = "CardMedia"

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent, CardMedia }
