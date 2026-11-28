import {
  useId,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  type ReactNode,
} from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export function TextField({
  label,
  hint,
  multiline,
  ...props
}: {
  label: string;
  hint?: string;
  multiline?: boolean;
} & InputHTMLAttributes<HTMLInputElement> &
  Pick<TextareaHTMLAttributes<HTMLTextAreaElement>, "rows">) {
  const id = useId();
  return (
    <div className="field teacher-field">
      <label htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea
          {...(props as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          id={id}
          aria-describedby={hint ? `${id}-hint` : undefined}
          rows={props.rows ?? 4}
        />
      ) : (
        <input
          {...props}
          id={id}
          aria-describedby={hint ? `${id}-hint` : undefined}
        />
      )}
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </div>
  );
}

export function SelectField({
  label,
  hint,
  children,
  ...props
}: {
  label: string;
  hint?: string;
  children: ReactNode;
} & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <div className="field teacher-field">
      <label htmlFor={id}>{label}</label>
      <select
        {...props}
        id={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
      >
        {children}
      </select>
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </div>
  );
}

export function OrderActions({
  name,
  index,
  length,
  move,
  remove,
}: {
  name: string;
  index: number;
  length: number;
  move: (direction: -1 | 1) => void;
  remove: () => void;
}) {
  return (
    <div className="teacher-order-actions">
      <button
        type="button"
        className="teacher-icon-button"
        disabled={index === 0}
        onClick={() => move(-1)}
        aria-label={`Move ${name} up`}
        title="Move up"
      >
        <ArrowUp size={16} />
      </button>
      <button
        type="button"
        className="teacher-icon-button"
        disabled={index === length - 1}
        onClick={() => move(1)}
        aria-label={`Move ${name} down`}
        title="Move down"
      >
        <ArrowDown size={16} />
      </button>
      <button
        type="button"
        className="teacher-icon-button teacher-danger"
        onClick={remove}
        aria-label={`Remove ${name}`}
        title="Remove"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  busy = false,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  busy?: boolean;
  children?: ReactNode;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={value => {
        if (!busy) onOpenChange(value);
      }}
    >
      <DialogContent
        className="teacher-dialog"
        onPointerDownOutside={event => {
          if (busy) event.preventDefault();
        }}
        onEscapeKeyDown={event => {
          if (busy) event.preventDefault();
        }}
        showCloseButton={!busy}
      >
        <DialogTitle className="serif">{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
        {children}
        <DialogFooter>
          <button
            type="button"
            className="button button-secondary"
            disabled={busy}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </button>
          <button
            type="button"
            className="button button-dark"
            disabled={busy}
            onClick={onConfirm}
          >
            {busy ? "Working…" : confirmLabel}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function newId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

export { moveItem, safeAssetUrl } from "./courseDraft";
