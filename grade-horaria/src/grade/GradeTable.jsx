import { C, MONO } from "./tokens";

export function GradeTable({ config, lookup, modo }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse" style={{ minWidth: 560 }}>
        <thead>
          <tr>
            <th className="text-left text-[11px] font-semibold px-2 py-2" style={{ color: C.inkFaint, fontFamily: MONO, width: 90 }}></th>
            {config.dias.map((d) => (
              <th key={d} className="text-center text-xs font-semibold px-2 py-2" style={{ color: C.inkSoft, borderBottom: `1px solid ${C.line}` }}>
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: config.periodos_por_dia }).map((_, p) => (
            <tr key={p}>
              <td className="text-[11px] px-2 py-2 align-top" style={{ color: C.inkFaint, fontFamily: MONO, borderTop: `1px solid ${C.lineSoft}` }}>
                {p + 1}ª aula
              </td>
              {config.dias.map((_, d) => {
                const entry = lookup[`${d}-${p}`];
                return (
                  <td key={d} className="p-1 align-top" style={{ borderTop: `1px solid ${C.lineSoft}` }}>
                    {entry ? (
                      <div className="rounded-md px-2 py-1.5" style={{ background: "#fff", borderLeft: `3px solid ${entry.disciplina_cor || C.inkFaint}`, boxShadow: "0 1px 2px rgba(28,43,58,0.06)" }}>
                        <div className="text-xs font-semibold truncate" style={{ color: C.ink }}>{entry.disciplina_nome}</div>
                        <div className="text-[11px] truncate" style={{ color: C.inkFaint }}>
                          {modo === "turma" ? entry.professor_nome : entry.turma_nome}
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-md px-2 py-1.5 text-[11px]" style={{ color: C.inkFaint, background: C.panelAlt }}>livre</div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
