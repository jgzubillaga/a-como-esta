import { useState, useCallback } from "react";

export function useCopy() {
  const [copied, setCopied] = useState(null);

  const copy = useCallback((text) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
    }
    setCopied(text);
    setTimeout(() => setCopied(null), 2000);
  }, []);

  return { copied, copy };
}