import { useEffect, useState } from "react";

export function useScript(src: string): "idle" | "loading" | "ready" | "error" {
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");

  useEffect(() => {
    let existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    if (existing) {
      setStatus(existing.dataset.status === "ready" ? "ready" : "loading");
    } else {
      existing = document.createElement("script");
      existing.src = src;
      existing.async = true;
      existing.dataset.status = "loading";
      document.body.appendChild(existing);
      setStatus("loading");
    }

    const handleLoad = () => {
      existing!.dataset.status = "ready";
      setStatus("ready");
    };
    const handleError = () => {
      existing!.dataset.status = "error";
      setStatus("error");
    };

    existing.addEventListener("load", handleLoad);
    existing.addEventListener("error", handleError);
    return () => {
      existing?.removeEventListener("load", handleLoad);
      existing?.removeEventListener("error", handleError);
    };
  }, [src]);

  return status;
}
