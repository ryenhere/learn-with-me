import { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useSubscription } from "../context/SubscriptionContext";
import { Crown, Lock } from "lucide-react";

interface ProGateProps {
  children: ReactNode;
  fallback?: ReactNode;
  featureName?: string;
}

export default function ProGate({ children, fallback, featureName }: ProGateProps) {
  const { isPro } = useSubscription();
  const navigate = useNavigate();

  if (isPro) return <>{children}</>;

  if (fallback) return <>{fallback}</>;

  return (
    <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
      <div className="h-14 w-14 rounded-2xl bg-amber-100 flex items-center justify-center mb-4">
        <Lock className="h-7 w-7 text-amber-500" />
      </div>
      <h3 className="text-base font-bold text-slate-800 mb-1">Fitur Pro</h3>
      <p className="text-sm text-slate-500 max-w-xs mb-4">
        {featureName
          ? `"${featureName}" hanya tersedia untuk pengguna Pro.`
          : "Fitur ini hanya tersedia untuk pengguna Pro."}
      </p>
      <button
        onClick={() => navigate("/pricing")}
        className="gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2"
      >
        <Crown className="h-4 w-4" />
        Upgrade ke Pro
      </button>
    </div>
  );
}
