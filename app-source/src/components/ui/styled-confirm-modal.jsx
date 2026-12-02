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
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => { if (event.key === "Escape") onCancel?.(); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const variantStyles = {
    destructive: "bg-destructive text-destructive-foreground hover:bg-destructive-hover hover:shadow-md",
    primary: "bg-primary text-primary-foreground hover:bg-primary-hover hover:shadow-md",
    accent: "bg-accent text-accent-foreground hover:bg-accent-hover hover:shadow-md",
    success: "bg-success text-success-foreground hover:bg-success/90 hover:shadow-md",
  };

  const cancelStyles = "flex-1 rounded-xl border border-border/60 bg-card px-4 py-3 text-sm font-semibold text-foreground transition-all hover:bg-secondary hover:shadow-sm";

  return (
    <div
      className={cn("fixed inset-0 z-[80] flex items-center justify-center bg-black/45 px-4 animate-fade-in", className)}
      role="presentation"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel?.(); }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="styled-confirm-title"
        aria-describedby="styled-confirm-description"
        className="w-full max-w-sm rounded-2xl border border-border/60 bg-card p-5 shadow-2xl animate-scale-in"
      >
        <div className="flex items-start justify-between">
          <h2 id="styled-confirm-title" className="text-[16px] font-extrabold text-foreground flex-1 pr-2">
            {title}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground shrink-0"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p id="styled-confirm-description" className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          {description}
        </p>
        <div className="mt-5 flex gap-3">
          {showCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className={cancelStyles}
            >
              {cancelLabel}
            </button>
          ) : null}
          <button
            type="button"
            onClick={onConfirm}
            className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${variantStyles[variant] || variantStyles.destructive}`}
          >
            {confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
