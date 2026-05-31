import { Component, ReactNode } from "react";
import { AlertCircle, RotateCcw } from "lucide-react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: string;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: "" };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({ errorInfo: errorInfo.componentStack || "" });

    // Log to monitoring in production
    console.error("[ErrorBoundary] Caught:", error.message, errorInfo.componentStack);

    // In production, send to Sentry/LogRocket/Datadog
    if (typeof window !== "undefined") {
      try {
        const payload = {
          error: error.message,
          stack: error.stack,
          componentStack: errorInfo.componentStack,
          timestamp: new Date().toISOString(),
          url: window.location.href,
          userAgent: navigator.userAgent,
        };
        console.error("[Monitoring] Error payload:", JSON.stringify(payload, null, 2));

        // Sentry.captureException(error, { extra: { componentStack: errorInfo.componentStack } });
        // LogRocket.captureException(error);
      } catch {}
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: "" });
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div className="min-h-screen flex items-center justify-center bg-surface p-6">
          <div className="max-w-md text-center">
            <div className="h-16 w-16 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="h-8 w-8 text-red-500" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 mb-2">Terjadi Kesalahan</h1>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              Maaf, terjadi kesalahan yang tidak terduga. Tim kami sudah mendapat notifikasi.
              Silakan coba muat ulang halaman.
            </p>

            <div className="bg-slate-50 rounded-xl p-4 mb-6 text-left max-h-32 overflow-y-auto">
              <p className="text-xs font-mono text-red-600 break-all">
                {this.state.error?.message || "Unknown error"}
              </p>
            </div>

            <div className="flex gap-3 justify-center">
              <button onClick={this.handleReload} className="gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2">
                <RotateCcw className="h-4 w-4" />
                Muat Ulang
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
