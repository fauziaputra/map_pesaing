"use client";

export interface NavigateWithViewTransitionOptions {
  navigate: () => void;
  sourceElement?: HTMLElement | null;
  transitionName?: string;
}

/**
 * Menjalankan navigasi SPA dengan View Transitions API apabila didukung
 * dan preferensi pengguna tidak mengaktifkan reduced motion.
 */
export function navigateWithViewTransition({
  navigate,
  sourceElement,
  transitionName = "campus-detail-title",
}: NavigateWithViewTransitionOptions): void {
  if (typeof document === "undefined" || typeof window === "undefined") {
    navigate();
    return;
  }

  const prefersReducedMotion =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  if (typeof document.startViewTransition !== "function" || prefersReducedMotion) {
    navigate();
    return;
  }

  if (sourceElement) {
    sourceElement.style.viewTransitionName = transitionName;
  }

  const finalizeTransition = () => {
    if (sourceElement) {
      sourceElement.style.viewTransitionName = "";
    }
    document.getElementById("main-heading")?.focus();
  };

  try {
    const transition = document.startViewTransition(() => {
      navigate();
    });
    transition.finished.then(finalizeTransition, finalizeTransition);
  } catch {
    finalizeTransition();
    navigate();
  }
}
