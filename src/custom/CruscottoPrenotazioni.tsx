// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("CruscottoPrenotazioni");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("CruscottoPrenotazioni");
import { useEffect } from "react";
import { Card, Field, useTable } from "../floware";

export default function CruscottoPrenotazioni() {__mk();
  const richieste = useTable("richieste-prenotazione");
  const tariffe = useTable("tariffe-sale");
  const sala = richieste ? richieste.column("Sala") : -1;
  const fascia = richieste ? richieste.column("Fascia") : -1;
  const importo = richieste ? richieste.column("Importo") : -1;
  const ts = tariffe ? tariffe.column("Sala") : -1;
  const tf = tariffe ? tariffe.column("Fascia") : -1;
  const tv = tariffe ? tariffe.column("Tariffa") : -1;
  const stato = tariffe ? tariffe.column("Stato") : -1;
  const pronta = Boolean(richieste && tariffe && ![sala, fascia, ts, tf, tv].includes(-1));
  const euro = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" });
  const calcoli = pronta && richieste && tariffe ? richieste.rows.map((r, index) => {__mk();
    const corrispondenze = tariffe.rows.filter((t) => (__mk(), t[ts] === r[sala] && t[tf] === r[fascia] && (stato < 0 || t[stato] === "Attiva")));
    const tariffa = corrispondenze[0];
    const valore = tariffa ? Number(tariffa[tv].replaceAll("€", "").split(".").join("").replace(",", ".").trim()) : -1;
    const valido = corrispondenze.length === 1 && Number.isFinite(valore) && valore >= 0;
    return { index, sala: r[sala], valido, valore: valido ? valore : 0, testo: valido ? euro.format(valore) : "Tariffa da verificare" };
  }) : [];
  useEffect(() => {__mk();
    if (!pronta || !richieste || importo < 0) return;
    for (const c of calcoli) {__mk();
      const r = richieste.rows[c.index];
      if (r && r[importo] !== c.testo) richieste.setCell(c.index, importo, c.testo);
    }
  }, [richieste, tariffe]);
  if (!pronta) return <Card title="Cruscotto prenotazioni"><p>Mancano le colonne Sala, Fascia o Tariffa necessarie al calcolo.</p></Card>;
  const totale = calcoli.reduce((somma, c) => (__mk(), somma + c.valore), 0);
  const mancanti = calcoli.filter((c) => (__mk(), !c.valido)).length;
  const nomi = [...new Set(calcoli.map((c) => (__mk(), c.sala)))];
  const gruppi = nomi.map((nome) => {__mk();
    const righe = calcoli.filter((c) => (__mk(), c.sala === nome));
    return { nome, numero: righe.length, totale: righe.reduce((somma, c) => (__mk(), somma + c.valore), 0) };
  });
  const massimo = Math.max(1, ...gruppi.map((g) => (__mk(), g.totale)));
  return <Card title="Cruscotto prenotazioni"><div className="grid gap-4">
    <div className="grid gap-3 sm:grid-cols-3"><Field label="Richieste registrate">{calcoli.length}</Field><Field label="Importo complessivo da tariffario">{euro.format(totale)}</Field><Field label="Tariffe da verificare">{mancanti}</Field></div>
    <p className="text-sm text-(--mk-muted)">Il totale comprende tutte le richieste registrate, anche quelle da verificare o sovrapposte. Ogni richiesta vale una tariffa della fascia scelta, non una tariffa oraria. Gli importi vengono ricalcolati anche quando cambia il tariffario.</p>
    {mancanti > 0 && <p role="alert" className="text-sm text-(--mk-danger)">Alcune richieste non hanno una tariffa attiva univoca: sono escluse dal totale economico.</p>}
    <div className="grid gap-3"><h3 className="font-semibold">Importi e numero di richieste per sala</h3>{gruppi.length === 0 && <p>Nessuna richiesta registrata.</p>}{gruppi.map((g) => (__mk(), <div key={g.nome} className="grid gap-1"><div className="flex flex-wrap justify-between gap-2 text-sm"><span>{g.nome || "Sala non indicata"} · {g.numero} richieste</span><strong>{euro.format(g.totale)}</strong></div><div className="h-3 rounded bg-(--mk-subtle)" aria-hidden="true"><div className="h-3 rounded bg-(--mk-primary)" style={{ width: String(g.totale / massimo * 100) + "%" }} /></div></div>))}</div>
  </div></Card>;
}
