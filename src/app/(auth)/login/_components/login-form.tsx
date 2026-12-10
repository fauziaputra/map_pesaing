"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { loginAction, type LoginActionState } from "@/lib/actions/auth";

export interface LoginFormProps {
  nextPath: string;
}

type ValidatableControl =
  | HTMLInputElement
  | HTMLSelectElement
  | HTMLTextAreaElement;

function isValidatableControl(
  target: EventTarget | null,
): target is ValidatableControl {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  if (
    target instanceof HTMLInputElement &&
    target.type === "hidden"
  ) {
    return false;
  }
  return target.matches("input, select, textarea");
}

function linkError(el: ValidatableControl, shown: boolean): void {
  const errorId = el.dataset.error;
  if (!errorId) return;

  const ids = (el.getAttribute("aria-describedby") ?? "")
    .split(/\s+/)
    .filter((id) => id && id !== errorId);

  if (shown) {
    ids.push(errorId);
  }

  if (ids.length > 0) {
    el.setAttribute("aria-describedby", ids.join(" "));
  } else {
    el.removeAttribute("aria-describedby");
  }
}

function spokenText(node: HTMLElement): string {
  const copy = node.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('[aria-hidden="true"]').forEach((el) => el.remove());
  copy.querySelectorAll('[role="img"][aria-label]').forEach((el) => {
    el.replaceWith(`${el.getAttribute("aria-label")}: `);
  });
  return (copy.textContent ?? "").replace(/\s+/g, " ").trim();
}

export function LoginForm({ nextPath }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState<
    LoginActionState,
    FormData
  >(loginAction, null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  const announcerRef = useRef<HTMLDivElement>(null);

  // Sinkronisasi :user-invalid + fallback WeakMap + satu region aria-live="polite" terpusat
  useEffect(() => {
    const form = formRef.current;
    const announcer = announcerRef.current;
    if (!form || !announcer) return;

    let announceTimer: number | undefined;
    let resetTimer: number | undefined;
    let announcedField: ValidatableControl | null = null;

    const announceError = (el: ValidatableControl) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const errorEl = document.getElementById(errorId);
      if (!errorEl) return;

      const labelEl = el.labels?.[0];
      const labelPrefix = labelEl ? `${spokenText(labelEl)}: ` : "";

      if (announceTimer !== undefined) {
        window.clearTimeout(announceTimer);
      }
      announcer.textContent = "";
      announcedField = el;

      // Jeda 500ms agar tidak bertabrakan dengan pengumuman field yang menerima fokus berikutnya
      announceTimer = window.setTimeout(() => {
        announcer.textContent = labelPrefix + spokenText(errorEl);
      }, 500);
    };

    const clearAnnouncement = (el: ValidatableControl) => {
      if (announcedField === el) {
        if (announceTimer !== undefined) {
          window.clearTimeout(announceTimer);
        }
        announcer.textContent = "";
        announcedField = null;
      }
    };

    // Inisialisasi seluruh input dengan aria-invalid="false" agar Firefox/Safari
    // tidak mengumumkan field required kosong sebagai invalid saat halaman dimuat.
    form
      .querySelectorAll<ValidatableControl>(
        'input:not([type="hidden"]), select, textarea',
      )
      .forEach((el) => {
        if (!el.hasAttribute("aria-invalid")) {
          el.setAttribute("aria-invalid", "false");
        }
      });

    const supportsUserInvalid =
      typeof CSS !== "undefined" && CSS.supports("selector(:user-invalid)");

    if (supportsUserInvalid) {
      const flagged = new WeakSet<Element>();
      const announced = new WeakSet<Element>();

      const syncAria = (target: EventTarget | null, announce = false) => {
        if (!isValidatableControl(target)) return;

        const invalid = target.matches(":user-invalid");
        if (invalid) {
          if (announce && !announced.has(target)) {
            announceError(target);
            announced.add(target);
          }
          target.setAttribute("aria-invalid", "true");
          linkError(target, true);
          flagged.add(target);
        } else if (
          flagged.has(target) ||
          target.getAttribute("aria-invalid") !== "true"
        ) {
          target.setAttribute("aria-invalid", "false");
          linkError(target, false);
          flagged.delete(target);
          announced.delete(target);
          clearAnnouncement(target);
        }
      };

      const handleBlur = (e: FocusEvent) => {
        syncAria(e.target, true);
      };

      const handleInput = (e: Event) => {
        if (!isValidatableControl(e.target)) return;
        if (e.target.classList.contains("field-server-invalid")) {
          e.target.classList.remove("field-server-invalid");
          flagged.add(e.target);
        }
        if (e.target.hasAttribute("aria-invalid")) {
          syncAria(e.target, false);
        }
      };

      const handleChange = (e: Event) => {
        syncAria(e.target, true);
      };

      const handleInvalid = (e: Event) => {
        if (e.target instanceof Element) {
          announced.add(e.target);
        }
        syncAria(e.target, false);
      };

      const handleReset = () => {
        if (resetTimer !== undefined) {
          window.clearTimeout(resetTimer);
        }
        resetTimer = window.setTimeout(() => {
          Array.from(form.elements).forEach((el) => {
            if (isValidatableControl(el)) {
              el.classList.remove("field-server-invalid");
              flagged.add(el);
              syncAria(el, false);
            }
          });
        }, 0);
      };

      form.addEventListener("blur", handleBlur, true);
      form.addEventListener("input", handleInput);
      form.addEventListener("change", handleChange, true);
      form.addEventListener("invalid", handleInvalid, true);
      form.addEventListener("reset", handleReset, true);

      return () => {
        form.removeEventListener("blur", handleBlur, true);
        form.removeEventListener("input", handleInput);
        form.removeEventListener("change", handleChange, true);
        form.removeEventListener("invalid", handleInvalid, true);
        form.removeEventListener("reset", handleReset, true);
        if (announceTimer !== undefined) window.clearTimeout(announceTimer);
        if (resetTimer !== undefined) window.clearTimeout(resetTimer);
      };
    }

    // Fallback berbasis WeakMap untuk browser yang belum mendukung :user-invalid
    const dirtyState = new WeakMap<
      Element,
      { hasInteracted: boolean; hasBlurred: boolean }
    >();
    const announced = new WeakSet<Element>();

    const updateFallbackState = (
      input: ValidatableControl,
      announce = false,
    ) => {
      const isValid = input.validity.valid;

      input.classList.toggle("user-invalid-fallback", !isValid);
      input.classList.toggle("user-valid-fallback", isValid);
      input.setAttribute("aria-invalid", isValid ? "false" : "true");
      linkError(input, !isValid);

      if (!isValid) {
        if (announce && !announced.has(input)) {
          announceError(input);
          announced.add(input);
        }
      } else {
        announced.delete(input);
        clearAnnouncement(input);
      }
    };

    const handleFallbackEvent = (event: Event) => {
      if (event.type === "reset") {
        Array.from(form.elements).forEach((control) => {
          if (isValidatableControl(control)) {
            dirtyState.delete(control);
            announced.delete(control);
            control.classList.remove(
              "user-invalid-fallback",
              "user-valid-fallback",
              "field-server-invalid",
            );
            control.setAttribute("aria-invalid", "false");
            linkError(control, false);
            clearAnnouncement(control);
          }
        });
        return;
      }

      if (!isValidatableControl(event.target)) return;
      const input = event.target;

      if (event.type === "invalid") {
        dirtyState.set(input, { hasInteracted: true, hasBlurred: true });
        announced.add(input);
        updateFallbackState(input, false);
        return;
      }

      if (event.type === "input") {
        input.classList.remove("field-server-invalid");
        const entry = dirtyState.get(input) ?? {
          hasInteracted: false,
          hasBlurred: false,
        };
        entry.hasInteracted = true;
        dirtyState.set(input, entry);
        if (entry.hasBlurred) {
          updateFallbackState(input, false);
        } else if (input.getAttribute("aria-invalid") === "true") {
          input.setAttribute("aria-invalid", "false");
          linkError(input, false);
        }
        return;
      }

      if (event.type === "change") {
        const entry = dirtyState.get(input) ?? {
          hasInteracted: false,
          hasBlurred: false,
        };
        entry.hasInteracted = true;
        dirtyState.set(input, entry);
        if (entry.hasBlurred) {
          updateFallbackState(input, true);
        }
        return;
      }

      if (event.type === "blur") {
        const entry = dirtyState.get(input) ?? {
          hasInteracted: false,
          hasBlurred: false,
        };
        entry.hasBlurred = true;
        dirtyState.set(input, entry);
        if (entry.hasInteracted) {
          updateFallbackState(input, true);
        }
      }
    };

    form.addEventListener("blur", handleFallbackEvent, true);
    form.addEventListener("input", handleFallbackEvent);
    form.addEventListener("change", handleFallbackEvent, true);
    form.addEventListener("invalid", handleFallbackEvent, true);
    form.addEventListener("reset", handleFallbackEvent, true);

    return () => {
      form.removeEventListener("blur", handleFallbackEvent, true);
      form.removeEventListener("input", handleFallbackEvent);
      form.removeEventListener("change", handleFallbackEvent, true);
      form.removeEventListener("invalid", handleFallbackEvent, true);
      form.removeEventListener("reset", handleFallbackEvent, true);
      if (announceTimer !== undefined) window.clearTimeout(announceTimer);
      if (resetTimer !== undefined) window.clearTimeout(resetTimer);
    };
  }, []);

  // Sinkronkan error field dari validasi Zod server-side (mis. format email tanpa TLD)
  useEffect(() => {
    const form = formRef.current;
    if (!form || !state?.fieldErrors) return;

    let firstInvalid: HTMLInputElement | null = null;
    const fieldMap: Array<[string, string[] | undefined]> = [
      ["login-email", state.fieldErrors.email],
      ["login-password", state.fieldErrors.password],
    ];

    for (const [id, messages] of fieldMap) {
      const input = form.querySelector<HTMLInputElement>(`#${id}`);
      if (!input) continue;

      if (messages && messages.length > 0) {
        input.classList.add("field-server-invalid");
        input.setAttribute("aria-invalid", "true");
        linkError(input, true);
        if (!firstInvalid) {
          firstInvalid = input;
        }
      }
    }

    if (firstInvalid) {
      firstInvalid.focus();
    }
  }, [state]);

  const serverEmailError = state?.fieldErrors?.email?.[0];
  const serverPasswordError = state?.fieldErrors?.password?.[0];

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="next" value={nextPath} />

      {/* Satu region aria-live="polite" terpusat untuk form */}
      <div ref={announcerRef} aria-live="polite" className="visually-hidden" />

      {state?.error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-[var(--color-danger)] px-3.5 py-3 text-sm font-medium text-[var(--color-danger)]"
          style={{ backgroundColor: "var(--color-danger-tint)" }}
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <div className="field flex flex-col gap-1.5">
        <label
          htmlFor="login-email"
          className="text-sm font-semibold text-[var(--color-text)]"
        >
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="username"
          autoCorrect="off"
          spellCheck={false}
          autoCapitalize="none"
          enterKeyHint="next"
          required
          aria-invalid="false"
          data-error="login-email-error"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nama@ubsi.ac.id"
          className="w-full rounded-lg px-3.5 py-2.5"
        />
        <p id="login-email-error" className="field-error">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {serverEmailError ??
              "Masukkan alamat email yang valid (contoh: nama@ubsi.ac.id)."}
          </span>
        </p>
      </div>

      <div className="field flex flex-col gap-1.5">
        <label
          htmlFor="login-password"
          className="text-sm font-semibold text-[var(--color-text)]"
        >
          Kata Sandi
        </label>
        <div className="relative flex items-center">
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            enterKeyHint="done"
            required
            aria-invalid="false"
            data-error="login-password-error"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg py-2.5 ps-3.5 pe-12"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-pressed={showPassword}
            aria-label={
              showPassword
                ? "Sembunyikan kata sandi"
                : "Tampilkan kata sandi"
            }
            aria-describedby="password-toggle-hint"
            className="absolute inset-y-0 end-0 inline-flex min-w-11 cursor-pointer items-center justify-center rounded-e-lg px-3 text-[var(--color-muted)] hover:text-[var(--color-text)]"
          >
            {showPassword ? (
              <EyeOff className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Eye className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
          <span id="password-toggle-hint" className="visually-hidden">
            Peringatan: tombol ini menampilkan kata sandi di layar.
          </span>
        </div>
        <p id="login-password-error" className="field-error">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{serverPasswordError ?? "Kata sandi wajib diisi."}</span>
        </p>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-3 text-base font-semibold transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
        style={{
          backgroundColor: "var(--color-brand)",
          color: "var(--color-brand-fg)",
        }}
      >
        {isPending ? "Memproses..." : "Masuk ke Dashboard"}
      </button>
    </form>
  );
}
