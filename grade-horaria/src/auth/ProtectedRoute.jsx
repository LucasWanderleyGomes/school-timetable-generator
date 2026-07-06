import { Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "./AuthContext";

export function ProtectedRoute({ children }) {
  const { usuario, carregando } = useAuth();

  if (carregando) {
    return (
      <div className="w-full flex items-center justify-center py-24" style={{ color: "#5A6B7C" }}>
        <Loader2 size={18} className="animate-spin" />
      </div>
    );
  }

  if (!usuario) return <Navigate to="/login" replace />;

  return children;
}
