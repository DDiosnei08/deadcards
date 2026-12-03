import { useEffect, useState } from "react";
import { useData } from "../lib/data";
import { strings, useT } from "../lib/i18n";
import { DEADLOCK_HEROES, NEED_PRIORITIES, NEEDED_HEROES_PATH, neededHeroPath, type NeedPriority, type NeededHeroes as Needs } from "../lib/neededHeroes";
import { pill, primaryBtn } from "../lib/ui";
import { HeroFace } from "./CardPicker";

const S = strings({
  pt: {
    lead: "Heróis que estão precisando de arte para as cartas especiais. Mande para os mais urgentes primeiro.",
    adminLead: "Você é admin: marque abaixo a prioridade de cada herói. Tocar de novo na marca ativa tira o pedido.",
    level: { 3: "Urgente", 2: "Precisando", 1: "Normal" },
    requests: "Pedidos", all: "Marcar heróis", heroes: (n: number) => (n === 1 ? "1 herói" : `${n} heróis`),
    none: "Nenhum pedido agora: qualquer herói serve.", send: "Enviar uma arte",
    loadError: "Não foi possível carregar os pedidos.", retry: "Tentar de novo", saveError: "Não foi possível salvar.",
    priorityOf: (hero: string) => `Prioridade de ${hero}`,
  },
  en: {
    lead: "Heroes that need art for special cards. Send the most urgent first.",
    adminLead: "You are an admin: set each hero's priority below. Tapping the active mark again removes the request.",
    level: { 3: "Urgent", 2: "Needed", 1: "Normal" },
    requests: "Requests", all: "Mark heroes", heroes: (n: number) => (n === 1 ? "1 hero" : `${n} heroes`),
    none: "No requests right now: any hero works.", send: "Submit art",
    loadError: "Could not load the requests.", retry: "Try again", saveError: "Could not save.",
    priorityOf: (hero: string) => `${hero} priority`,
  },
  es: {
    lead: "Héroes que necesitan arte para las cartas especiales. Manda primero para los más urgentes.",
    adminLead: "Eres admin: marca abajo la prioridad de cada héroe. Tocar de nuevo la marca activa quita el pedido.",
    level: { 3: "Urgente", 2: "Necesario", 1: "Normal" },
    requests: "Pedidos", all: "Marcar héroes", heroes: (n: number) => (n === 1 ? "1 héroe" : `${n} héroes`),
    none: "Ningún pedido ahora: cualquier héroe sirve.", send: "Enviar un arte",
    loadError: "No se pudieron cargar los pedidos.", retry: "Intentar de nuevo", saveError: "No se pudo guardar.",
    priorityOf: (hero: string) => `Prioridad de ${hero}`,
  },
});

/** Cor de cada prioridade: no selo, no título do grupo e no botão marcado. Escrita inteira para o Tailwind achar. */
const TONE: Record<NeedPriority, { text: string; on: string }> = {
  3: { text: "text-rose-300", on: "bg-rose-500/20 text-rose-100 ring-1 ring-rose-300/50" },
  2: { text: "text-amber-300", on: "bg-amber-500/20 text-amber-100 ring-1 ring-amber-300/50" },
  1: { text: "text-zinc-300", on: "bg-zinc-100/15 text-zinc-100 ring-1 ring-zinc-200/40" },
};
const byName = (a: string, b: string) => a.localeCompare(b);

/**
 * Cartas necessárias: quem não é admin vê só os heróis com pedido, agrupados por prioridade.
 * O admin vê os mesmos grupos e, embaixo, todos os heróis em ordem alfabética para marcar (a ordem não muda ao marcar).
 */
export function NeededHeroes({ onSend }: { onSend: () => void }) {
  const t = useT(S);
  const { me } = useData();
  const [needs, setNeeds] = useState<Needs>();
  const [failed, setFailed] = useState(false);
  const [saveError, setSaveError] = useState<string>();

  const fetchNeeds = () =>
    fetch(NEEDED_HEROES_PATH).then((r) => (r.ok ? (r.json() as Promise<Needs>) : Promise.reject(new Error()))).then(setNeeds, () => setFailed(true));
  useEffect(() => { void fetchNeeds(); }, []);
  const retry = () => { setFailed(false); void fetchNeeds(); };

  const mark = async (hero: string, level: NeedPriority) => {
    if (!needs) return;
    const before = needs;
    const priority = needs[hero] === level ? null : level;
    const next = { ...needs };
    if (priority) next[hero] = priority; else delete next[hero];
    setNeeds(next);
    setSaveError(undefined);
    try {
      const r = await fetch(neededHeroPath(hero), { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ priority }) });
      if (!r.ok) throw new Error();
      setNeeds((await r.json()) as Needs);
    } catch {
      setNeeds(before);
      setSaveError(hero);
    }
  };

  if (failed) {
    return (
      <div className="flex flex-wrap items-center gap-4" role="alert">
        <p className="text-sm text-zinc-300">{t.loadError}</p>
        <button type="button" onClick={retry} className={pill(false)}>{t.retry}</button>
      </div>
    );
  }

  if (!needs) {
    return (
      <div className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-3" aria-busy="true">
        {Array.from({ length: 8 }, (_, i) => <div key={i} className="h-16 rounded-xl bg-zinc-100/5" />)}
      </div>
    );
  }

  const marked = Object.keys(needs).length;
  return (
    <div className="flex flex-col gap-8">
      <p className="max-w-2xl text-sm text-zinc-200">{me?.admin ? t.adminLead : t.lead}</p>

      {marked === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-2xl bg-zinc-950/40 p-6">
          <p className="text-sm text-zinc-300">{t.none}</p>
          <button type="button" onClick={onSend} className={primaryBtn}>{t.send}</button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {NEED_PRIORITIES.map((level) => {
            const heroes = Object.keys(needs).filter((h) => needs[h] === level).sort(byName);
            if (!heroes.length) return null;
            return (
              <section key={level} aria-labelledby={`need-${level}`} className="flex flex-col gap-3">
                <h3 id={`need-${level}`} className={`flex items-baseline gap-3 font-display text-base font-extrabold tracking-[0.11em] uppercase ${TONE[level].text}`}>
                  {t.level[level]}
                  <span className="font-sans text-xs font-bold tracking-normal text-zinc-400 normal-case">{t.heroes(heroes.length)}</span>
                </h3>
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-3">
                  {heroes.map((hero) => (
                    <li key={hero} className="flex items-center gap-3 rounded-xl bg-zinc-950/40 p-3">
                      <HeroFace hero={hero} className="size-10" />
                      <span className="text-sm font-bold text-zinc-100">{hero}</span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {me?.admin && (
        <section aria-labelledby="need-all" className="flex flex-col gap-3">
          <h3 id="need-all" className="font-display text-base font-extrabold tracking-[0.11em] text-zinc-100 uppercase">{t.all}</h3>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] gap-3">
            {[...DEADLOCK_HEROES].sort(byName).map((hero) => (
              <li key={hero} className="flex flex-col gap-3 rounded-xl bg-zinc-950/40 p-3">
                <div className="flex items-center gap-3">
                  <HeroFace hero={hero} className="size-10" />
                  <span className="text-sm font-bold text-zinc-100">{hero}</span>
                </div>
                <div role="group" aria-label={t.priorityOf(hero)} className="flex flex-wrap gap-1">
                  {[1, 2, 3].map((n) => {
                    const level = n as NeedPriority;
                    const on = needs[hero] === level;
                    return (
                      <button key={level} type="button" aria-pressed={on} onClick={() => void mark(hero, level)}
                        className={`min-h-11 flex-1 cursor-pointer rounded-lg px-2 text-xs font-bold tracking-wider uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 sm:min-h-9 ${on ? TONE[level].on : "text-zinc-400 hover:bg-zinc-100/5 hover:text-white active:bg-zinc-100/10"}`}>
                        {t.level[level]}
                      </button>
                    );
                  })}
                </div>
                {saveError === hero && <p role="alert" className="text-xs text-rose-300">{t.saveError}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
