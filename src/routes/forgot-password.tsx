import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CircleCheck, CircleAlert, Mail } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { localizeAuthValidation, clearAuthValidation } from "@/lib/auth-validation";
import { authErrorMessage } from "@/lib/auth-errors";
import { requestPasswordRecovery, recoveryConfirmation } from "@/lib/password-recovery";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Parolni tiklash — PeerSwap" }] }),
  component: PasswordRecoveryPage,
});

function PasswordRecoveryPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const inFlight = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || confirmed) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    setConfirmed(false);
    try {
      await requestPasswordRecovery(email);
      setConfirmed(true);
    } catch (failure) {
      setError(
        authErrorMessage(
          failure,
          "Tiklash havolasini yuborib bo‘lmadi. Birozdan so‘ng qayta urinib ko‘ring.",
          "uz",
          window.location.hostname,
        ),
      );
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return (
    <AuthLayout>
      <div className="peer-auth-panel motion-page surface-card w-full max-w-md rounded-2xl border border-border p-8 shadow-xl">
        <Link to="/" className="text-sm font-medium text-muted-foreground hover:text-foreground">
          ← PeerSwap Asosiy sahifa
        </Link>
        <h1 className="mt-4 text-2xl font-bold tracking-tight">Parolni tiklash</h1>
        <p id="recovery-help" className="mt-2 text-sm text-muted-foreground">
          Hisobingiz uchun ishlatgan elektron pochta manzilini kiriting.
        </p>
        <form
          className="mt-6 space-y-4"
          onSubmit={submit}
          onInvalidCapture={(event) => {
            localizeAuthValidation(event);
            setError((event.target as HTMLInputElement).validationMessage);
          }}
          onInputCapture={clearAuthValidation}
        >
          <div className="space-y-2">
            <Label htmlFor="email">Elektron pochta</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              aria-describedby={error ? "recovery-help recovery-error" : "recovery-help"}
              disabled={busy || !ready}
              value={email}
              placeholder="siz@example.com"
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
                setConfirmed(false);
              }}
            />
          </div>
          {error && (
            <p
              id="recovery-error"
              role="alert"
              className="flex items-start gap-2 text-sm text-destructive"
            >
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}
          <Button
            type="submit"
            loading={busy}
            disabled={busy || confirmed || !ready}
            className="w-full gap-2"
          >
            <Mail className="size-4" aria-hidden="true" />
            {busy ? "Yuborilmoqda…" : "Tiklash havolasini yuborish"}
          </Button>
        </form>
        <div role="status" aria-live="polite" aria-atomic="true">
          {confirmed && (
            <p className="mt-4 flex items-start gap-2 text-sm">
              <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{recoveryConfirmation}</span>
            </p>
          )}
        </div>
        <p className="mt-6 text-center text-sm">
          <Link to="/login" className="font-medium text-primary-ink underline underline-offset-4">
            Kirish sahifasiga qaytish
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
