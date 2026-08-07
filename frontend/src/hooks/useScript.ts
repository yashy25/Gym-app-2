import { useEffect, useState } from "react";

const loadedScripts = new Set<string>();

export function useScript(src: string): "idle" | "loading" | "ready" | "error" {
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">(
    loadedScripts.has(src) ? "ready" : "loading"
  );

  useEffect(() => {
    if (loadedScripts.has(src)) {
      setStatus("ready");
      return;
    }

    let script = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = src;
      script.async = true;
      document.head.appendChild(script);
    }

    const handleLoad = () => {
      loadedScripts.add(src);
      setStatus("ready");
    };
    const handleError = () => setStatus("error");

    script.addEventListener("load", handleLoad);
    script.addEventListener("error", handleError);

    return () => {
      script?.removeEventListener("load", handleLoad);
      script?.removeEventListener("error", handleError);
    };
  }, [src]);

  return status;
}
