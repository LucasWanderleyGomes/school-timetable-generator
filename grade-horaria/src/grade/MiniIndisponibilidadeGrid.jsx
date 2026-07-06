import { Fragment } from "react";
import { C, MONO } from "./tokens";

export function MiniIndisponibilidadeGrid({ config, value, onToggle }) {
  return (
    <div className="inline-block rounded-md overflow-hidden" style={{ border: `1px solid ${C.line}` }}>
      <div className="grid" style={{ gridTemplateColumns: `60px repeat(${config.dias.length}, 40px)` }}>
        <div style={{ background: C.panel }} />
        {config.dias.map((d) => (
          <div key={d} className="text-center py-1 text-[10px] font-semibold" style={{ background: C.panel, color: C.inkFaint, fontFamily: MONO }}>
            {d}
          </div>
        ))}
        {Array.from({ length: config.periodos_por_dia }).map((_, p) => (
          <Fragment key={p}>
            <div className="text-[10px] px-1.5 py-1 flex items-center" style={{ color: C.inkFaint, fontFamily: MONO, background: C.panel }}>
              {p + 1}ª aula
            </div>
            {config.dias.map((_, d) => {
              const key = `${d}-${p}`;
              const marcado = value.includes(key);
              return (
                <button
                  key={key}
                  onClick={() => onToggle(key)}
                  style={{ height: 24, background: marcado ? C.danger : "#fff", borderTop: `1px solid ${C.lineSoft}`, borderLeft: `1px solid ${C.lineSoft}` }}
                />
              );
            })}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
