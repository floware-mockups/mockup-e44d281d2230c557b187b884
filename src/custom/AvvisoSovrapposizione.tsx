// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("AvvisoSovrapposizione");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("AvvisoSovrapposizione");
import { useTable, type CellProps } from "../floware";

function giorno(testo: string) {__mk();
  const t = testo.trim().split("T")[0];
  const p = t.split("/");
  return p.length === 3 ? p[2] + "-" + Number(p[1]) + "-" + Number(p[0]) : t.split("-").map((v) => (__mk(), String(Number(v)))).join("-");
}
function minuti(testo: string) {__mk();
  const p = testo.trim().split(":");
  if (p.length !== 2) return -1;
  const h = Number(p[0]);
  const m = Number(p[1]);
  return Number.isInteger(h) && Number.isInteger(m) && h >= 0 && h < 24 && m >= 0 && m < 60 ? h * 60 + m : -1;
}
export default function AvvisoSovrapposizione({ pageId, rowIndex, value }: CellProps) {__mk();
  const table = useTable(pageId);
  if (!table) return <span>{value}</span>;
  const sala = table.column("Sala");
  const data = table.column("Data");
  const inizio = table.column("Ora inizio");
  const fine = table.column("Ora fine");
  const numero = table.column("Numero pratica");
  const riga = table.rows[rowIndex];
  if (!riga || [sala, data, inizio, fine, numero].includes(-1)) return <span>{value}</span>;
  const da = minuti(riga[inizio]);
  const a = minuti(riga[fine]);
  const conflitti = da >= 0 && a > da && riga[sala] && riga[data] ? table.rows.filter((r, i) => (__mk(), i < rowIndex && r[sala] === riga[sala] && giorno(r[data]) === giorno(riga[data]) && minuti(r[inizio]) >= 0 && minuti(r[fine]) > minuti(r[inizio]) && da < minuti(r[fine]) && a > minuti(r[inizio]))) : [];
  return <div className="grid gap-1"><span>{value}</span>{conflitti.length > 0 && <span role="alert" className="text-sm text-(--mk-danger)">Sala già prenotata: sovrapposizione con {conflitti.map((r) => (__mk(), r[numero])).join(", ")}.</span>}{(da < 0 || a <= da) && <span className="text-sm text-(--mk-danger)">Controllare gli orari: usare HH:MM e fine successiva all’inizio.</span>}</div>;
}
