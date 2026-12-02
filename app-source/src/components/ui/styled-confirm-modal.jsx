import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function StyledConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "destructive",
  showCancel = true,
  onConfirm,
  onCancel,
  className,
  glass = false,
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => { if (event.key === "Escape") onCancel?.(); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const variantStyles = {
    destructive: "btn btn-destructive",
    primary: "btn btn-primary",
    accent: "btn btn-accent",
    success: "btn btn-success",
    "gradient-primary": "btn btn-gradient-primary",
    "gradient-accent": "btn btn-gradient-accent",
  };

  const cancelStyles = "btn btn-outline";

  return (
    <div
      className={cn("fixed inset-0 z-modal-backdrop flex items-center justify-center px-4 animate-fade-in", className)}
      role="presentation"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel?.(); }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="styled-confirm-title"
        aria-describedby="styled-confirm-description"
        className={cn(
          "w-full max-w-sm rounded-modal p-6 animate-scale-in",
          glass
            ? "bg-glass-strong backdrop-blur-glass-lg border-glass-strong shadow-glass-lg"
            : "bg-surface border-border-default shadow-elevation-6"
        )}
      >
        <div className="flex items-start justify-between">
          <h2 id="styled-confirm-title" className="text-lg font-bold text-text-primary flex-1 pr-2">
            {title}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            className="icon-button touch-target"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p id="styled-confirm-description" className="mt-4 text-base text-text-secondary leading-relaxed">
          {description}
        </p>
        <div className="mt-6 flex gap-3">
          {showCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className={cn(cancelStyles, "flex-1")}
            >
              {cancelLabel}
            </button>
          ) : null}
          <button
            type="button"
            onClick={onConfirm}
            className={cn(variantStyles[variant] || variantStyles.destructive, "flex-1")}
          >
            {confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
