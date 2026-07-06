import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogIn, Loader2 } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { C } from "../grade/tokens";
import { AuthShell } from "./AuthShell";
import { TextInput, FieldLabel, StatusBanner } from "../grade/ui";
import { AlertTriangle } from "lucide-react";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);

  const aoEnviar = async (e) => {
    e.preventDefault();
    setErro(null);
    setCarregando(true);
    try {
      await login(username, password);
      navigate("/app");
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <AuthShell
      titulo="Entrar"
      subtitulo="Acesse sua conta para gerenciar suas grades."
      rodape={<>Ainda não tem conta? <Link to="/cadastro" style={{ color: C.primary, fontWeight: 500 }}>Criar conta</Link></>}
    >
      <form onSubmit={aoEnviar} className="flex flex-col gap-4">
        {erro && <StatusBanner tone="danger" icon={AlertTriangle} title="Não foi possível entrar" text={erro} />}
        <div>
          <FieldLabel>Usuário</FieldLabel>
          <TextInput value={username} onChange={(e) => setUsername(e.target.value)} autoFocus required />
        </div>
        <div>
          <FieldLabel>Senha</FieldLabel>
          <TextInput type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <button
          type="submit"
          disabled={carregando}
          className="mt-2 flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-semibold text-white disabled:opacity-60"
          style={{ background: C.primary }}
        >
          {carregando ? <Loader2 size={15} className="animate-spin" /> : <LogIn size={15} />}
          {carregando ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </AuthShell>
  );
}
