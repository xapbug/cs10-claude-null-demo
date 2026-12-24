"use client";

import { useEffect, useRef } from "react";

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id?: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/** Cloudflare's robot check. It draws nothing unless the site has a key, and reports its token through `onToken`. */
export function TurnstileWidget({ siteKey, onToken }: { siteKey: string; onToken: (token: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let widget: string | undefined;
    function draw() {
      const api = window.turnstile;
      if (!api || !box.current || widget !== undefined) return;
      widget = api.render(box.current, {
        sitekey: siteKey,
        callback: onToken,
        "expired-callback": () => onToken(""),
        "error-callback": () => onToken(""),
      });
    }
    const existing = document.querySelector<HTMLScriptElement>("script[data-turnstile]");
    const __xapAc = new AbortController();
    if (existing) {
      if (window.turnstile) draw();
      else existing.addEventListener("load", draw, { signal: __xapAc.signal });
    } else {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.dataset.turnstile = "1";
      script.addEventListener("load", draw, { signal: __xapAc.signal });
      document.head.appendChild(script);
    }
    return () => { __xapAc.abort(); };
  }, [siteKey, onToken]);
  return <div ref={box} />;
}
