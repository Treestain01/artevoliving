import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Button } from './ui/Button';

interface EnquireModalProps {
  itemName: string;
  onClose: () => void;
}

type Status = 'idle' | 'submitting' | 'success' | 'error';

/**
 * "Request a quote" dialog — the showcase's single conversion path (no cart). Traps focus,
 * closes on Escape/scrim, and returns focus to the trigger on close.
 */
export function EnquireModal({ itemName, onClose }: EnquireModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>('idle');

  useEffect(() => {
    const trigger = document.activeElement as HTMLElement | null;
    firstFieldRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') trapFocus(e);
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      // Return focus to whatever opened the modal (a11y).
      trigger?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function trapFocus(e: KeyboardEvent) {
    const focusables = dialogRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input, textarea, select',
    );
    if (!focusables || focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('submitting');
    // No backend write endpoint in this phase — simulate a successful enquiry.
    window.setTimeout(() => setStatus('success'), 700);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="absolute inset-0 bg-[var(--color-scrim)] backdrop-blur-sm" aria-hidden="true" />
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="enquire-title"
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-e3"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close enquiry form"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-md text-fg-muted hover:bg-surface-raised hover:text-fg"
        >
          ✕
        </button>

        {status === 'success' ? (
          <div className="py-6 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-success/15 text-success">
              ✓
            </div>
            <h2 id="enquire-title" className="font-display text-h3 text-fg">
              Enquiry sent
            </h2>
            <p className="mt-2 text-fg-muted">
              Thank you — our studio will be in touch about the {itemName} shortly.
            </p>
            <Button className="mt-6 w-full" onClick={onClose}>
              Done
            </Button>
          </div>
        ) : (
          <>
            <p className="eyebrow">Request a quote</p>
            <h2 id="enquire-title" className="mt-1 font-display text-h3 text-fg">
              Enquire about the {itemName}
            </h2>
            <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
              <Field label="Name" htmlFor="enq-name">
                <input
                  ref={firstFieldRef}
                  id="enq-name"
                  name="name"
                  required
                  className={inputClass}
                  autoComplete="name"
                />
              </Field>
              <Field label="Email" htmlFor="enq-email">
                <input
                  id="enq-email"
                  name="email"
                  type="email"
                  required
                  className={inputClass}
                  autoComplete="email"
                />
              </Field>
              <Field label="Message" htmlFor="enq-message">
                <textarea
                  id="enq-message"
                  name="message"
                  rows={3}
                  className={inputClass}
                  defaultValue={`I'd love to learn more about the ${itemName}.`}
                />
              </Field>
              <Button type="submit" className="w-full" disabled={status === 'submitting'}>
                {status === 'submitting' ? 'Sending…' : 'Send enquiry'}
              </Button>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
}

const inputClass =
  'w-full rounded-md border border-border-strong bg-bg px-3 py-2 text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none';

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-fg-muted">
        {label}
      </label>
      {children}
    </div>
  );
}
