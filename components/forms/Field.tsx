import { CircleAlert, LoaderCircle } from "lucide-react";

type FieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  /** Receives the attributes that connect the input to its hint and error. */
  children: (attributes: { id: string; name: string; "aria-invalid": boolean; "aria-describedby"?: string }) => React.ReactNode;
};

/** A label, optional hint, the input and its error message, all linked together. */
export function Field({ id, label, hint, error, children }: FieldProps) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`field ${error ? "has-error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {hint && (
        <p id={`${id}-hint`} className="hint">
          {hint}
        </p>
      )}
      {children({ id, name: id, "aria-invalid": !!error, "aria-describedby": describedBy })}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

/** Errors use an icon and words, never colour alone. */
export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="field-error">
      <CircleAlert aria-hidden="true" size={18} />
      {message}
    </p>
  );
}

/** A list of everything that needs fixing, with links that jump to each field. */
export function ErrorSummary({ errors, ref }: { errors: Record<string, string>; ref: React.Ref<HTMLDivElement> }) {
  const entries = Object.entries(errors);
  if (!entries.length) return null;
  return (
    <div className="error-summary" role="alert" tabIndex={-1} ref={ref}>
      <h3>Please fix {entries.length === 1 ? "this" : "these"}</h3>
      <ul>
        {entries.map(([id, message]) => (
          <li key={id}>
            <a
              href={`#${id}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(id)?.focus();
              }}
            >
              {message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A trap for spam bots. People never see it or reach it with the keyboard. */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="honeypot" aria-hidden="true">
      <label>
        Leave this empty
        <input name="website" tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  );
}

export function SubmitButton({ sending, children, sendingText }: { sending: boolean; children: React.ReactNode; sendingText: string }) {
  return (
    // aria-disabled (not disabled) keeps keyboard focus on the button while sending.
    <button type="submit" className="btn btn-primary" aria-disabled={sending}>
      {sending && <LoaderCircle aria-hidden="true" size={20} className="spin" />}
      {sending ? sendingText : children}
    </button>
  );
}
