"use client";

import { useEffect } from "react";

export function PopoverPolyfillLoader() {
  useEffect(() => {
    if (
      typeof HTMLElement !== "undefined" &&
      !Object.hasOwn(HTMLElement.prototype, "popover")
    ) {
      void import("@oddbird/popover-polyfill");
    }
  }, []);

  return null;
}
