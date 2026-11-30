import { useState } from "react";
import { collectionAlbums, type AlbumKind } from "../lib/collection";
import { useData } from "../lib/data";
import { strings, useT } from "../lib/i18n";
import { useMyCards } from "../lib/myCards";
import { getPlayerOvr, useLabel } from "../lib/cards";
import { field, pill, primaryBtn } from "../lib/ui";
import { Card } from "./Card";

const S = strings({
  pt: { title: "Álbuns", team: "Por time", hero: "Por herói", role: "Por função", search: "Buscar álbum", progress: (n: number, total: number) => `${n} de ${total} cartas`, total: (n: number) => `${n} cartas`, complete: "Completo", open: "Ver álbum", back: "Todos os álbuns", missing: "Só cartas que faltam", login: "Entre para acompanhar seu progresso nos álbuns.", loading: "Carregando sua coleção…", empty: "Nenhum álbum encontrado.", done: "Você completou este álbum!", more: "Mostrar mais", hint: "Os álbuns acompanham as cartas ativas do catálogo." },
  en: { title: "Albums", team: "By team", hero: "By hero", role: "By role", search: "Search albums", progress: (n: number, total: number) => `${n} of ${total} cards`, total: (n: number) => `${n} cards`, complete: "Complete", open: "View album", back: "All albums", missing: "Missing cards only", login: "Sign in to track your album progress.", loading: "Loading your collection…", empty: "No albums found.", done: "You completed this album!", more: "Show more", hint: "Albums follow the active cards in the catalog." },
  es: { title: "Álbumes", team: "Por equipo", hero: "Por héroe", role: "Por función", search: "Buscar álbum", progress: (n: number, total: number) => `${n} de ${total} cartas`, total: (n: number) => `${n} cartas`, complete: "Completo", open: "Ver álbum", back: "Todos los álbumes", missing: "Solo cartas que faltan", login: "Inicia sesión para seguir tu progreso en los álbumes.", loading: "Cargando tu colección…", empty: "No se encontraron álbumes.", done: "¡Completaste este álbum!", more: "Mostrar más", hint: "Los álbumes siguen las cartas activas del catálogo." },
});

export function CollectionAlbums({ onOpenCard }: { onOpenCard: (id: string) => void }) {
  const t = useT(S);
  const label = useLabel();
  const { players, teams, me } = useData();
  const { owned } = useMyCards();
  const [kind, setKind] = useState<AlbumKind>("team");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string>();
  const [missing, setMissing] = useState(false);
  const [limit, setLimit] = useState(24);
  const albums = collectionAlbums(players, teams, owned, kind);
  const nameOf = (name: string) => kind === "role" ? label(name) : name;
  const album = albums.find((item) => item.key === selected);
  const shown = albums.filter((item) => nameOf(item.name).toLowerCase().includes(query.trim().toLowerCase()));
  const cards = album?.cards.filter((card) => !missing || !owned?.has(card.id)).sort((a, b) => getPlayerOvr(b) - getPlayerOvr(a)) ?? [];
  return (
    <section aria-label={t.title} className="flex flex-col gap-5">
      <p className="text-sm text-zinc-400">{t.hint}</p>
      {!me && <p className="text-sm text-zinc-300">{t.login}</p>}
      {me && !owned && <p role="status" className="text-sm text-zinc-400">{t.loading}</p>}
      <div role="group" aria-label={t.title} className="flex flex-wrap gap-2">
        {(["team", "hero", "role"] as const).map((key) => <button type="button" key={key} className={pill(kind === key)} aria-pressed={kind === key} onClick={() => { setKind(key); setSelected(undefined); setLimit(24); }}>{t[key]}</button>)}
      </div>
      {album ? <>
        <button type="button" className={`${pill(false)} self-start`} onClick={() => { setSelected(undefined); setLimit(24); }}>{t.back}</button>
        <h2 className="font-display text-2xl text-dl-text">{nameOf(album.name)}</h2>
        <p className="text-sm text-zinc-300">{owned ? t.progress(album.owned, album.total) : t.total(album.total)}</p>
        {owned && <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-zinc-300"><input type="checkbox" checked={missing} onChange={(event) => { setMissing(event.target.checked); setLimit(24); }} className="size-4 accent-amber-300" />{t.missing}</label>}
        {!cards.length && <p role="status" className="text-sm text-zinc-300">{t.done}</p>}
        <ul className="flex flex-wrap justify-center gap-6 sm:justify-start">{cards.slice(0, limit).map((card) => <li key={card.id} className={owned && !owned.has(card.id) ? "opacity-75 grayscale" : undefined}><Card player={card} variant="medium" onOpen={() => onOpenCard(card.id)} /></li>)}</ul>
        {cards.length > limit && <button type="button" className={`${primaryBtn} self-center`} onClick={() => setLimit((value) => value + 24)}>{t.more}</button>}
      </> : <>
        <input type="search" value={query} onChange={(event) => { setQuery(event.target.value); setLimit(24); }} aria-label={t.search} placeholder={t.search} className={`${field} w-full sm:max-w-sm`} />
        {!shown.length && <p className="text-sm text-zinc-400">{t.empty}</p>}
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.slice(0, limit).map((item) => <li key={item.key} className="noir-glass flex min-w-0 flex-col gap-4 rounded-xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-lg wrap-anywhere text-dl-text">{nameOf(item.name)}</h2>{owned && item.owned === item.total && <span className="text-xs font-bold text-emerald-300">{t.complete}</span>}</div>
          <p className="text-sm text-zinc-300">{owned ? t.progress(item.owned, item.total) : t.total(item.total)}</p>
          {owned && <div role="progressbar" aria-label={nameOf(item.name)} aria-valuenow={item.percent} aria-valuemin={0} aria-valuemax={100} className="h-2 rounded-full bg-zinc-800"><div className="h-full rounded-full bg-dl-text" style={{ width: `${item.percent}%` }} /></div>}
          <button type="button" className={`${primaryBtn} self-start`} onClick={() => { setSelected(item.key); setMissing(false); setLimit(24); }}>{t.open}</button>
        </li>)}</ul>
        {shown.length > limit && <button type="button" className={`${primaryBtn} self-center`} onClick={() => setLimit((value) => value + 24)}>{t.more}</button>}
      </>}
    </section>
  );
}
