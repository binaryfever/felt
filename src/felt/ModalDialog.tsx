import { useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from "react";

const FOCUSABLE = "button:not(:disabled), a[href], input:not(:disabled), [tabindex]:not([tabindex='-1'])";

/** A native modal dialog that stays open until its owner unmounts it. */
export function ModalDialog({
  className,
  label,
  onDismiss,
  children,
}: {
  className: string;
  label: string;
  onDismiss: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const dismiss = useRef(onDismiss);
  dismiss.current = onDismiss;

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    dialog.focus({ preventScroll: true });
    return () => dialog.close();
  }, []);

  // A focused control that becomes disabled drops focus out of the dialog.
  useLayoutEffect(() => {
    const dialog = ref.current;
    const active = document.activeElement;
    if (dialog?.open && (!dialog.contains(active) || active?.matches(":disabled"))) {
      dialog.focus({ preventScroll: true });
    }
  });

  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) dismiss.current();
      return;
    }
    if (event.key !== "Tab") return;
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === event.currentTarget)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <dialog
      ref={ref}
      className={`felt-dialog ${className}`}
      aria-label={label}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onCancel={(event) => {
        event.preventDefault();
        dismiss.current();
      }}
      onClose={(event) => {
        // Browsers can force a close that cancel could not prevent.
        const dialog = event.currentTarget;
        if (dialog.isConnected && !dialog.open) {
          dialog.showModal();
          dismiss.current();
        }
      }}
    >
      {children}
    </dialog>
  );
}
