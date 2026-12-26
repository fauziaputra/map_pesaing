interface SchedulerWithYield {
  yield?: () => Promise<void>;
}

/**
 * Menyerahkan kembali kendali ke main thread agar browser dapat memproses
 * input pengguna dan repaint (menjaga INP <= 200 ms).
 * Menggunakan `scheduler.yield()` bila tersedia, dengan fallback `setTimeout(..., 0)`.
 */
export async function yieldToMain(): Promise<void> {
  if (typeof window !== "undefined") {
    const scheduler = (window as Window & { scheduler?: SchedulerWithYield })
      .scheduler;
    if (scheduler && typeof scheduler.yield === "function") {
      await scheduler.yield();
      return;
    }
  }

  await new Promise<void>((resolve) => {
    setTimeout(resolve, 0);
  });
}
