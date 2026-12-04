// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("ConfermaPrenotazione");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("ConfermaPrenotazione");
import { Button, Dialog, useTable, type ConfirmProps } from "../floware";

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
export default function ConfermaPrenotazione({ action, confirm, cancel }: ConfirmProps) {__mk();
  const table = useTable(action.pageId);
  if (!table) return <Dialog title="Verifica non disponibile" onClose={cancel} footer={<Button onClick={cancel}>Chiudi</Button>}>La pagina non è disponibile.</Dialog>;
  const sala = table.column("Sala");
  const data = table.column("Data");
  const inizio = table.column("Ora inizio");
  const fine = table.column("Ora fine");
  const numero = table.column("Numero pratica");
  const completa = ![sala, data, inizio, fine, numero].includes(-1);
  const riga = action.row;
  const da = completa ? minuti(riga[inizio] || "") : -1;
  const a = completa ? minuti(riga[fine] || "") : -1;
  const valida = completa && Boolean(riga[sala]) && Boolean(riga[data]) && da >= 0 && a > da;
  const conflitti = valida ? table.rows.filter((r) => (__mk(), r[sala] === riga[sala] && giorno(r[data]) === giorno(riga[data]) && minuti(r[inizio]) >= 0 && minuti(r[fine]) > minuti(r[inizio]) && da < minuti(r[fine]) && a > minuti(r[inizio]))) : [];
  return <Dialog title={conflitti.length ? "Sala già prenotata" : "Verifica prenotazione"} onClose={cancel} footer={<><Button variant="secondary" onClick={cancel}>Torna alla richiesta</Button><Button disabled={!valida} onClick={confirm}>{conflitti.length ? "Aggiungi comunque" : "Conferma aggiunta"}</Button></>}>
    {!valida ? <p>Indicare sala, data e orari validi nel formato HH:MM, con fine successiva all’inizio.</p> : conflitti.length ? <div role="alert"><p>La sala risulta già prenotata nello stesso intervallo. La nuova richiesta verrà segnalata come sovrapposta.</p><ul className="list-disc pl-5">{conflitti.map((r, i) => (__mk(), <li key={i}>{r[numero]}: {r[inizio]}–{r[fine]}</li>))}</ul></div> : <p>Nessuna sovrapposizione rilevata per la sala, la data e gli orari indicati.</p>}
  </Dialog>;
}
