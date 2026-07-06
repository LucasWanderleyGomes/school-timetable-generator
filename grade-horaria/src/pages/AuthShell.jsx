import { Link } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import { C, SERIF, SANS } from "../grade/tokens";

export function AuthShell({ titulo, subtitulo, children, rodape }) {
  return (
    <div style={{ background: C.bg, minHeight: "100vh", fontFamily: SANS, color: C.ink }} className="flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <Link to="/" className="flex items-center gap-2.5 justify-center mb-8">
          <div className="flex items-center justify-center rounded-lg" style={{ width: 32, height: 32, background: C.primary, color: "#fff" }}>
            <CalendarDays size={17} />
          </div>
          <span style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 18 }}>Grade Horária</span>
        </Link>

        <div className="rounded-xl p-7" style={{ background: C.panel, border: `1px solid ${C.lineSoft}` }}>
          <h1 style={{ fontFamily: SERIF, fontSize: 22, fontWeight: 600 }}>{titulo}</h1>
          {subtitulo && <p className="text-sm mt-1.5" style={{ color: C.inkSoft }}>{subtitulo}</p>}
          <div className="mt-6">{children}</div>
        </div>

        {rodape && <div className="text-center mt-5 text-sm" style={{ color: C.inkSoft }}>{rodape}</div>}
      </div>
    </div>
  );
}
