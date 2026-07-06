import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus, Loader2, AlertTriangle } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { C } from "../grade/tokens";
import { AuthShell } from "./AuthShell";
import { TextInput, FieldLabel, StatusBanner } from "../grade/ui";

export default function CadastroPage() {
  const { registrar } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);

  const aoEnviar = async (e) => {
    e.preventDefault();
    setErro(null);
    setCarregando(true);
    try {
      await registrar(username, email, password);
      navigate("/app");
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <AuthShell
      titulo="Criar conta"
      subtitulo="Leva menos de um minuto."
      rodape={<>Já tem conta? <Link to="/login" style={{ color: C.primary, fontWeight: 500 }}>Entrar</Link></>}
    >
      <form onSubmit={aoEnviar} className="flex flex-col gap-4">
        {erro && <StatusBanner tone="danger" icon={AlertTriangle} title="Não foi possível criar a conta" text={erro} />}
        <div>
          <FieldLabel>Usuário</FieldLabel>
          <TextInput value={username} onChange={(e) => setUsername(e.target.value)} autoFocus required />
        </div>
        <div>
          <FieldLabel>E-mail</FieldLabel>
          <TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <FieldLabel>Senha</FieldLabel>
          <TextInput type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
          <p className="text-xs mt-1.5" style={{ color: C.inkFaint }}>Pelo menos 8 caracteres, evite senhas óbvias ou só números.</p>
        </div>
        <button
          type="submit"
          disabled={carregando}
          className="mt-2 flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-semibold text-white disabled:opacity-60"
          style={{ background: C.primary }}
        >
          {carregando ? <Loader2 size={15} className="animate-spin" /> : <UserPlus size={15} />}
          {carregando ? "Criando…" : "Criar conta"}
        </button>
      </form>
    </AuthShell>
  );
}
