import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef(({ className, type, error, ...props }, ref) => (
  <input
    type={type}
    className={cn(
      "input touch-target",
      "aria-invalid:border-error aria-invalid:focus:ring-error/20",
      className
    )}
    ref={ref}
    aria-invalid={error ? "true" : "false"}
    {...props}
  />
))
Input.displayName = "Input"

const Textarea = React.forwardRef(({ className, ...props }, ref) => (
  <textarea
    className={cn("input textarea", className)}
    ref={ref}
    {...props}
  />
))
Textarea.displayName = "Textarea"

const Select = React.forwardRef(({ className, ...props }, ref) => (
  <select
    className={cn("input select", className)}
    ref={ref}
    {...props}
  />
))
Select.displayName = "Select"

const Label = React.forwardRef(({ className, ...props }, ref) => (
  <label
    className={cn("label", className)}
    ref={ref}
    {...props}
  />
))
Label.displayName = "Label"

const HelperText = React.forwardRef(({ className, error, ...props }, ref) => (
  <p
    className={cn("helper-text", error && "helper-text-error", className)}
    ref={ref}
    {...props}
  />
))
HelperText.displayName = "HelperText"

const InputWrapper = React.forwardRef(({ className, children, icon, trailingIcon, ...props }, ref) => (
  <div ref={ref} className={cn("input-wrapper", className)} {...props}>
    {icon && <span className="input-icon" aria-hidden="true">{icon}</span>}
    {React.Children.map(children, child => 
      React.isValidElement(child) ? React.cloneElement(child, {
        className: cn(child.props.className, icon && "input-with-icon", trailingIcon && "input-with-trailing-icon")
      }) : child
    )}
    {trailingIcon && <span className="input-trailing-icon" aria-hidden="true">{trailingIcon}</span>}
  </div>
))
InputWrapper.displayName = "InputWrapper"

export { Input, Textarea, Select, Label, HelperText, InputWrapper }
