import { Link } from "react-router-dom";
import { CalendarDays, Sparkles, ShieldCheck, Users, ArrowRight, CheckCircle2 } from "lucide-react";
import { C, SERIF, SANS, MONO } from "../grade/tokens";

const RECURSOS = [
  {
    icon: Sparkles,
    titulo: "Geração automática",
    texto: "Cadastre turmas, professores e disciplinas — o algoritmo monta a grade sozinho, sem choques de horário.",
  },
  {
    icon: Users,
    titulo: "Vários professores e turmas",
    texto: "Cada professor leciona só as disciplinas que você atribuir, com horários de indisponibilidade opcionais.",
  },
  {
    icon: ShieldCheck,
    titulo: "Seguro por padrão",
    texto: "Autenticação por token, limite de tentativas de login e dados isolados por conta.",
  },
];

const PASSOS = [
  "Configure os dias letivos e quantas aulas por dia",
  "Cadastre disciplinas e professores",
  "Monte o currículo semanal de cada turma",
  "Clique em gerar — a grade sai pronta, sem conflitos",
];

export default function LandingPage() {
  return (
    <div style={{ background: C.bg, minHeight: "100vh", fontFamily: SANS, color: C.ink }}>
      {/* nav */}
      <nav className="flex items-center justify-between px-6 md:px-10 py-5 max-w-[1180px] mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center rounded-lg" style={{ width: 32, height: 32, background: C.primary, color: "#fff" }}>
            <CalendarDays size={17} />
          </div>
          <span style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 18 }}>Grade Horária</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm font-medium px-3 py-2 rounded-md" style={{ color: C.inkSoft }}>Entrar</Link>
          <Link to="/cadastro" className="text-sm font-medium px-4 py-2 rounded-md text-white" style={{ background: C.primary }}>Criar conta</Link>
        </div>
      </nav>

      {/* hero */}
      <header className="px-6 md:px-10 pt-12 pb-16 max-w-[1180px] mx-auto">
        <div className="max-w-2xl">
          <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold mb-5" style={{ background: C.primaryBg, color: C.primaryDark }}>
            Gerador de grade horária escolar
          </span>
          <h1 style={{ fontFamily: SERIF, fontSize: "clamp(32px, 5vw, 48px)", fontWeight: 600, lineHeight: 1.15, letterSpacing: "-0.02em" }}>
            Monte a grade da sua escola em minutos, não em dias
          </h1>
          <p className="mt-5 text-base md:text-lg" style={{ color: C.inkSoft, lineHeight: 1.6 }}>
            Cadastre turmas, professores e disciplinas. O sistema encontra automaticamente um
            horário para cada aula, sem professor duplicado, sem turma sobreposta.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/cadastro" className="flex items-center gap-2 px-5 py-3 rounded-md text-sm font-semibold text-white" style={{ background: C.primary }}>
              Começar agora <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="px-5 py-3 rounded-md text-sm font-semibold" style={{ border: `1px solid ${C.line}`, color: C.ink }}>
              Já tenho conta
            </Link>
          </div>
        </div>
      </header>

      {/* recursos */}
      <section className="px-6 md:px-10 py-14" style={{ borderTop: `1px solid ${C.lineSoft}`, background: C.panel }}>
        <div className="max-w-[1180px] mx-auto grid md:grid-cols-3 gap-6">
          {RECURSOS.map((r) => (
            <div key={r.titulo} className="rounded-xl p-5" style={{ background: C.panelAlt }}>
              <div className="flex items-center justify-center rounded-lg mb-4" style={{ width: 36, height: 36, background: C.primaryBg, color: C.primaryDark }}>
                <r.icon size={18} />
              </div>
              <h3 className="text-base font-semibold mb-1.5">{r.titulo}</h3>
              <p className="text-sm" style={{ color: C.inkSoft, lineHeight: 1.55 }}>{r.texto}</p>
            </div>
          ))}
        </div>
      </section>

      {/* como funciona */}
      <section className="px-6 md:px-10 py-14 max-w-[1180px] mx-auto">
        <h2 style={{ fontFamily: SERIF, fontSize: 26, fontWeight: 600 }} className="mb-8">Como funciona</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {PASSOS.map((texto, i) => (
            <div key={texto} className="flex items-start gap-3 p-4 rounded-lg" style={{ background: C.panel, border: `1px solid ${C.lineSoft}` }}>
              <span
                className="flex items-center justify-center rounded-full shrink-0 text-xs font-semibold"
                style={{ width: 24, height: 24, background: C.ink, color: "#fff", fontFamily: MONO }}
              >
                {i + 1}
              </span>
              <p className="text-sm pt-0.5" style={{ color: C.inkSoft }}>{texto}</p>
            </div>
          ))}
        </div>
      </section>

      {/* cta final */}
      <section className="px-6 md:px-10 py-16" style={{ borderTop: `1px solid ${C.lineSoft}` }}>
        <div className="max-w-[1180px] mx-auto rounded-2xl p-10 md:p-14 text-center" style={{ background: C.ink }}>
          <h2 style={{ fontFamily: SERIF, fontSize: 28, fontWeight: 600, color: "#fff" }}>Pronto para organizar sua grade?</h2>
          <p className="mt-3 text-sm" style={{ color: "#B7C2CE" }}>Leva menos de dois minutos pra criar sua conta e começar a cadastrar.</p>
          <Link to="/cadastro" className="inline-flex items-center gap-2 mt-7 px-6 py-3 rounded-md text-sm font-semibold" style={{ background: "#fff", color: C.ink }}>
            <CheckCircle2 size={16} /> Criar conta gratuita
          </Link>
        </div>
      </section>

      <footer className="px-6 md:px-10 py-8 text-center text-xs" style={{ color: C.inkFaint }}>
        Projeto pessoal de portfólio — geração de grade horária escolar.
      </footer>
    </div>
  );
}
