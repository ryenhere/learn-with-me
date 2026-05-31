// ── Action Safety Hook — loading state, double-click prevention, error feedback ──
import { useState, useCallback, useRef } from "react";
import { useToast } from "../components/ToastProvider";

interface UseActionOptions {
  successMessage?: string;
  errorMessage?: string;
  onSuccess?: () => void;
  onError?: (error: any) => void;
}

export function useAction(options: UseActionOptions = {}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const processingRef = useRef(false);
  const { toast } = useToast();

  const run = useCallback(
    async (action: () => Promise<void> | void) => {
      if (processingRef.current) return; // Double-click prevention
      processingRef.current = true;
      setLoading(true);
      setError(null);

      try {
        await action();
        if (options.successMessage) {
          toast("success", options.successMessage);
        }
        options.onSuccess?.();
      } catch (err: any) {
        const msg = err?.message || options.errorMessage || "Terjadi kesalahan. Coba lagi.";
        setError(msg);
        toast("error", msg);
        options.onError?.(err);
      } finally {
        setLoading(false);
        processingRef.current = false;
      }
    },
    [options, toast],
  );

  return { loading, error, run };
}
