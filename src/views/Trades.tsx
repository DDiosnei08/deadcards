import { useEffect, useState, type FormEvent } from "react";
import { Card } from "../components/Card";
import { TradeActivity, TradeMatchesPanel } from "../components/TradeActivity";
import { tradesChanged } from "../lib/tradeAlerts";
import { refreshTradeLists } from "../lib/tradeLists";
import { getPlayerOvr } from "../lib/cards";
import { api, useData } from "../lib/data";
import { strings, useLocale, useT } from "../lib/i18n";
import { refreshMyCards, useMyCards } from "../lib/myCards";
import type { PublicProfile } from "../lib/profile";
import type { TradeFolder, TradeItem, TradeOffer, TradePage, TradeSide } from "../lib/trades";
import { field, pageTitle, pill, primaryBtn } from "../lib/ui";
import { SignInOptions } from "./Login";

const S = strings({
  pt: {
    title: "Trocas", new: "Nova proposta", handle: "@ da outra pessoa", find: "Buscar coleção", searching: "Buscando…", ovr: "OVR",
    counter: "Fazer contraproposta", counterTitle: "Contraproposta", counterSend: "Enviar contraproposta", counterCancel: "Cancelar edição", counterHint: "A proposta anterior será substituída. A outra pessoa precisa aceitar os novos termos.", counterDeadline: "Sem outra data, mantém o vencimento da proposta anterior.", replaced: "Substituída por contraproposta", awaitingYou: "Precisa da sua resposta", awaitingOther: "Aguardando a outra pessoa",
    give: "Você entrega", receive: "Você recebe", choose: "Escolha uma carta", deadline: "Prazo combinado (opcional)",
    defaultDeadline: "Sem outra data, a proposta vence em 7 dias.", send: "Enviar proposta", sending: "Enviando…", sent: "Proposta enviada.",
    conditions: "Ao aceitar, as duas cartas mudam de dono. Até lá, a disponibilidade pode mudar.",
    incoming: "Recebidas", outgoing: "Enviadas", history: "Histórico", loading: "Carregando propostas…", loadingCards: "Carregando sua coleção…", empty: "Nenhuma proposta aqui.",
    accept: "Aceitar e trocar", decline: "Recusar", cancel: "Cancelar proposta", working: "Aguarde…", done: "Proposta atualizada.",
    expires: "Vence em", created: "Enviada em", retry: "Tentar novamente", refresh: "Atualizar", more: "Mostrar mais", login: "Entre para propor e receber trocas.",
    noCards: "Não há cartas disponíveis para esta troca. Cada pessoa precisa oferecer uma carta ativa que a outra ainda não tenha.",
    statuses: { pending: "Pendente", accepted: "Concluída", declined: "Recusada", cancelled: "Cancelada", expired: "Expirada" },
    errors: { login: "Entre para continuar.", invalid: "Confira o destinatário, as cartas e o prazo.", not_found: "Pessoa ou proposta não encontrada.", self: "Escolha outra pessoa para trocar.", unavailable: "Uma das cartas ficou indisponível ou já pertence à outra pessoa. Confira as coleções.", closed: "Esta proposta já foi encerrada. Atualize a lista.", expired: "Esta proposta expirou. Envie uma nova.", id_conflict: "Os dados desta proposta mudaram. Refaça a seleção.", failed: "Não foi possível concluir agora. Tente novamente." } as Record<string, string>,
  },
  en: {
    title: "Trades", new: "New offer", handle: "Other person's @", find: "Find collection", searching: "Searching…", ovr: "OVR",
    counter: "Make counteroffer", counterTitle: "Counteroffer", counterSend: "Send counteroffer", counterCancel: "Cancel editing", counterHint: "This replaces the previous offer. The other person must accept the new terms.", counterDeadline: "Without another date, keeps the previous offer's deadline.", replaced: "Replaced by counteroffer", awaitingYou: "Needs your response", awaitingOther: "Waiting for the other person",
    give: "You give", receive: "You receive", choose: "Choose a card", deadline: "Agreed deadline (optional)",
    defaultDeadline: "Without another date, the offer expires in 7 days.", send: "Send offer", sending: "Sending…", sent: "Offer sent.",
    conditions: "Accepting transfers both cards. Availability may change until then.",
    incoming: "Received", outgoing: "Sent", history: "History", loading: "Loading offers…", loadingCards: "Loading your collection…", empty: "No offers here.",
    accept: "Accept and trade", decline: "Decline", cancel: "Cancel offer", working: "Please wait…", done: "Offer updated.",
    expires: "Expires", created: "Sent", retry: "Try again", refresh: "Refresh", more: "Show more", login: "Sign in to send and receive trade offers.",
    noCards: "No cards are available for this trade. Each person must offer an active card the other does not own.",
    statuses: { pending: "Pending", accepted: "Completed", declined: "Declined", cancelled: "Cancelled", expired: "Expired" },
    errors: { login: "Sign in to continue.", invalid: "Check the recipient, cards, and deadline.", not_found: "Person or offer not found.", self: "Choose another person to trade with.", unavailable: "A card is unavailable or already owned by the other person. Check both collections.", closed: "This offer has already closed. Refresh the list.", expired: "This offer expired. Send a new one.", id_conflict: "The offer details changed. Select the cards again.", failed: "Couldn't complete this right now. Try again." },
  },
  es: {
    title: "Intercambios", new: "Nueva propuesta", handle: "@ de la otra persona", find: "Buscar colección", searching: "Buscando…", ovr: "OVR",
    counter: "Hacer contrapropuesta", counterTitle: "Contrapropuesta", counterSend: "Enviar contrapropuesta", counterCancel: "Cancelar edición", counterHint: "La propuesta anterior será reemplazada. La otra persona debe aceptar los nuevos términos.", counterDeadline: "Sin otra fecha, mantiene el vencimiento de la propuesta anterior.", replaced: "Reemplazada por contrapropuesta", awaitingYou: "Necesita tu respuesta", awaitingOther: "Esperando a la otra persona",
    give: "Entregas", receive: "Recibes", choose: "Elige una carta", deadline: "Plazo acordado (opcional)",
    defaultDeadline: "Sin otra fecha, la propuesta vence en 7 días.", send: "Enviar propuesta", sending: "Enviando…", sent: "Propuesta enviada.",
    conditions: "Al aceptar, las dos cartas cambian de dueño. La disponibilidad puede cambiar hasta entonces.",
    incoming: "Recibidas", outgoing: "Enviadas", history: "Historial", loading: "Cargando propuestas…", loadingCards: "Cargando tu colección…", empty: "No hay propuestas aquí.",
    accept: "Aceptar e intercambiar", decline: "Rechazar", cancel: "Cancelar propuesta", working: "Espera…", done: "Propuesta actualizada.",
    expires: "Vence", created: "Enviada", retry: "Reintentar", refresh: "Actualizar", more: "Mostrar más", login: "Inicia sesión para proponer y recibir intercambios.",
    noCards: "No hay cartas disponibles para este intercambio. Cada persona debe ofrecer una carta activa que la otra todavía no tenga.",
    statuses: { pending: "Pendiente", accepted: "Completada", declined: "Rechazada", cancelled: "Cancelada", expired: "Vencida" },
    errors: { login: "Inicia sesión para continuar.", invalid: "Revisa el destinatario, las cartas y el plazo.", not_found: "Persona o propuesta no encontrada.", self: "Elige a otra persona para intercambiar.", unavailable: "Una carta no está disponible o la otra persona ya la tiene. Revisa las colecciones.", closed: "Esta propuesta ya terminó. Actualiza la lista.", expired: "La propuesta venció. Envía otra.", id_conflict: "Los datos de la propuesta cambiaron. Elige las cartas otra vez.", failed: "No se pudo completar ahora. Inténtalo de nuevo." },
  },
});

const newDraft = (handle: string, requested = "", offered = "") => ({ id: crypto.randomUUID(), handle, offered, requested, deadline: "" });

export function Trades({ recipientHandle = "", requestedId = "", offeredId = "", onOpenCard }: { recipientHandle?: string; requestedId?: string; offeredId?: string; onOpenCard: (id: string) => void }) {
  const t = useT(S);
  const locale = useLocale();
  const { me, players } = useData();
  const { owned } = useMyCards();
  const [draft, setDraft] = useState(() => newDraft(recipientHandle, requestedId, offeredId));
  const [counter, setCounter] = useState<TradeOffer>();
  const [recipient, setRecipient] = useState<PublicProfile>();
  const [folder, setFolder] = useState<TradeFolder>("incoming");
  const [page, setPage] = useState<TradePage>();
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState<string | undefined>(recipientHandle ? "lookup" : undefined);
  const [error, setError] = useState<string>();
  const [listError, setListError] = useState(false);
  const [notice, setNotice] = useState<"sent" | "done">();
  const userId = me?.id;
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" });

  useEffect(() => {
    if (!recipientHandle || !userId) return;
    let active = true;
    api.tradeProfile(recipientHandle).then((person) => {
      if (!active) return;
      if (person.id === userId) setError("self"); else setRecipient(person);
    }).catch((failure: unknown) => { if (active) setError((failure as { code?: string })?.code ?? "failed"); })
      .finally(() => { if (active) setBusy(undefined); });
    return () => { active = false; };
  }, [recipientHandle, userId]);

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    api.trades(folder, undefined, controller.signal).then((result) => {
      if (!controller.signal.aborted) setPage(result);
    }).catch(() => {
      if (!controller.signal.aborted) setListError(true);
    });
    return () => controller.abort();
  }, [folder, revision, userId]);

  const refreshOffers = () => {
    void refreshMyCards();
    void refreshTradeLists();
    tradesChanged();
    setPage(undefined);
    setListError(false);
    setRevision((value) => value + 1);
  };

  const showError = (failure: unknown) => {
    const code = (failure as { code?: string })?.code;
    setError(code || "failed");
  };
  const updateDraft = (patch: Partial<typeof draft>) => setDraft((current) => ({ ...current, ...patch, id: crypto.randomUUID() }));
  const startDraft = async (handle: string, requested = "", offered = "", parent?: TradeOffer) => {
    setBusy("lookup"); setError(undefined); setNotice(undefined); setRecipient(undefined);
    setCounter(parent); setDraft(newDraft(handle, requested, offered));
    window.scrollTo({ top: 0, behavior: "instant" });
    try {
      const person = await api.tradeProfile(handle);
      if (person.id === userId) return setError("self");
      setRecipient(person);
      document.getElementById("trade-new-title")?.focus();
    } catch (failure) { showError(failure); } finally { setBusy(undefined); }
  };
  const find = async (event: FormEvent) => {
    event.preventDefault();
    setBusy("lookup"); setError(undefined); setNotice(undefined); setRecipient(undefined);
    try {
      const person = await api.tradeProfile(draft.handle.trim().replace(/^@/, ""));
      if (person.id === userId) return setError("self");
      if (!person.handle) return setError("not_found");
      setRecipient(person);
      updateDraft({ offered: "", requested: "" });
    } catch (failure) { showError(failure); } finally { setBusy(undefined); }
  };

  const theirs = new Set(recipient?.cards);
  const available = players.filter((player) => !player.inactive).sort((a, b) => getPlayerOvr(b) - getPlayerOvr(a));
  const give = available.filter((player) => owned?.has(player.id) && !theirs.has(player.id));
  const receive = available.filter((player) => theirs.has(player.id) && !owned?.has(player.id));
  const preview: TradeItem[] = [
    ...give.filter((player) => player.id === draft.offered).map((player) => ({ side: "offered" as const, playerId: player.id, player })),
    ...receive.filter((player) => player.id === draft.requested).map((player) => ({ side: "requested" as const, playerId: player.id, player })),
  ];

  const send = async (event: FormEvent) => {
    event.preventDefault();
    setBusy("create"); setError(undefined); setNotice(undefined);
    try {
      const expiresAt = draft.deadline ? Math.floor(new Date(draft.deadline).getTime() / 1000) : null;
      if (expiresAt !== null && !Number.isSafeInteger(expiresAt)) return setError("invalid");
      await api.createTrade({ id: draft.id, method: "card-swap", recipient: recipient!.handle ?? recipient!.id, offered: [draft.offered], requested: [draft.requested], expiresAt, ...(counter ? { counterOf: counter.id } : {}) });
      setCounter(undefined); setDraft(newDraft("")); setRecipient(undefined); setNotice("sent"); setFolder("outgoing"); refreshOffers();
    } catch (failure) { showError(failure); } finally { setBusy(undefined); }
  };
  const act = async (id: string, action: "accept" | "decline" | "cancel") => {
    setBusy(id); setError(undefined); setNotice(undefined);
    try {
      await api.tradeAction(id, action);
      setNotice("done"); refreshOffers();
    } catch (failure) { showError(failure); refreshOffers(); } finally { setBusy(undefined); }
  };
  const more = async () => {
    if (!page?.next) return;
    setBusy("more"); setError(undefined);
    try {
      const next = await api.trades(folder, page.next);
      setPage({ offers: [...page.offers, ...next.offers], next: next.next });
    } catch (failure) { showError(failure); } finally { setBusy(undefined); }
  };

  if (!me) return <section className="flex flex-col gap-4"><h1 className={pageTitle}>{t.title}</h1><p className="text-sm text-zinc-300">{t.login}</p><div className="max-w-sm"><SignInOptions /></div></section>;

  return (
    <section className="mx-auto flex max-w-4xl flex-col gap-6">
      <h1 className={pageTitle}>{t.title}</h1>
      <TradeActivity revision={revision} onView={(key) => { setFolder(key); refreshOffers(); requestAnimationFrame(() => document.getElementById("trade-offers")?.scrollIntoView({ block: "start" })); }} />
      <TradeMatchesPanel disabled={!!busy} onChoose={(match) => { void startDraft(match.handle, match.receive, match.give); }} />
      {error && <p role="alert" className="text-sm text-red-300">{t.errors[error] ?? t.errors.failed}</p>}
      {notice && <p role="status" className="text-sm text-emerald-300">{t[notice]}</p>}
      <section className="noir-glass flex flex-col gap-5 rounded-2xl p-4 sm:p-6" aria-labelledby="trade-new-title">
        <h2 id="trade-new-title" tabIndex={-1} className="rounded-md font-display text-lg text-dl-text focus-visible:outline-2 focus-visible:outline-zinc-100">{counter ? t.counterTitle : t.new}</h2>
        {counter && <><p className="text-sm text-zinc-300">{t.counterHint}</p><button type="button" disabled={!!busy} className={`${pill(false)} self-start disabled:opacity-50`} onClick={() => { setCounter(undefined); setDraft(newDraft("")); setRecipient(undefined); }}>{t.counterCancel}</button></>}
        <form onSubmit={find} className="flex flex-wrap items-end gap-3">
          <label className="flex min-w-0 flex-1 flex-col gap-2 text-sm text-zinc-300">
            {t.handle}
            <input className={`${field} w-full disabled:opacity-50`} value={draft.handle} disabled={!!busy || !!counter} maxLength={65} required autoCapitalize="none" autoComplete="off" spellCheck={false}
              onChange={(event) => { updateDraft({ handle: event.target.value, requested: "", offered: "" }); setRecipient(undefined); }} />
          </label>
          {!counter && <button type="submit" disabled={!!busy} className={primaryBtn}>{busy === "lookup" ? t.searching : t.find}</button>}
        </form>
        {recipient && (
          <form onSubmit={send} className="flex flex-col gap-5">
            <p className="text-sm font-bold wrap-anywhere text-dl-text">{recipient.name} · @{recipient.handle}</p>
            {owned === null ? <p role="status" className="text-sm text-zinc-400">{t.loadingCards}</p> : give.length > 0 && receive.length > 0 ? (
              <>
                <div className="flex flex-col gap-4 sm:flex-row">
                  {([{ key: "offered", label: t.give, cards: give }, { key: "requested", label: t.receive, cards: receive }] as const).map(({ key, label, cards }) => (
                    <label key={key} className="flex min-w-0 flex-1 flex-col gap-2 text-sm text-zinc-300">
                      {label}
                      <select className={`${field} w-full`} required disabled={!!busy} value={draft[key]} onChange={(event) => updateDraft({ [key]: event.target.value })}>
                        <option value="">{t.choose}</option>
                        {cards.map((player) => <option key={player.id} value={player.id}>{player.name} · {player.hero} · {getPlayerOvr(player)} {t.ovr}</option>)}
                      </select>
                    </label>
                  ))}
                </div>
                <TradeCards items={preview} ownSide="offered" onOpenCard={onOpenCard} />
                <label className="flex max-w-sm flex-col gap-2 text-sm text-zinc-300">
                  {t.deadline}
                  <input type="datetime-local" value={draft.deadline} disabled={!!busy} onChange={(event) => updateDraft({ deadline: event.target.value })} className={`${field} w-full min-w-0`} aria-describedby="trade-deadline-hint" />
                </label>
                <p id="trade-deadline-hint" className="text-xs text-zinc-400">{counter ? `${t.counterDeadline} ${date.format(counter.expiresAt * 1000)}` : t.defaultDeadline}</p>
                <p className="text-sm text-zinc-300">{t.conditions}</p>
                <button type="submit" disabled={!!busy || preview.length !== 2} className={`${primaryBtn} self-start`}>{busy === "create" ? t.sending : counter ? t.counterSend : t.send}</button>
              </>
            ) : <p className="text-sm text-zinc-400">{t.noCards}</p>}
          </form>
        )}
      </section>

      <div id="trade-offers" role="group" aria-label={t.title} className="flex scroll-mt-24 flex-wrap gap-2">
        {(["incoming", "outgoing", "history"] as const).map((key) => <button key={key} type="button" disabled={!!busy} aria-pressed={folder === key} onClick={() => { setFolder(key); refreshOffers(); }} className={`${pill(folder === key)} disabled:cursor-wait disabled:opacity-50`}>{t[key]}</button>)}
        <button type="button" disabled={!!busy} onClick={refreshOffers} className={`${pill(false)} disabled:cursor-wait disabled:opacity-50`}>{t.refresh}</button>
      </div>
      {listError ? <div role="alert" className="flex flex-col items-start gap-3 text-sm text-red-300"><p>{t.errors.failed}</p><button type="button" onClick={refreshOffers} className={primaryBtn}>{t.retry}</button></div>
        : !page ? <p role="status" className="text-sm text-zinc-400">{t.loading}</p>
          : page.offers.length === 0 && <p className="text-sm text-zinc-400">{t.empty}</p>}
      {page?.offers.map((offer) => {
        const sender = offer.sender.id === me.id;
        const other = sender ? offer.recipient : offer.sender;
        return (
          <article key={offer.id} className="noir-glass flex flex-col gap-5 rounded-2xl p-4 sm:p-6">
            <header className="flex flex-wrap items-center justify-between gap-2">
              <p className="min-w-0 font-bold wrap-anywhere text-dl-text">{other.name}{other.handle && ` · @${other.handle}`}</p>
              <p className="text-xs font-bold text-zinc-300">{offer.replacedBy ? t.replaced : t.statuses[offer.status]}</p>
            </header>
            {offer.counterOf && <p className="text-sm font-bold text-dl-text">{t.counterTitle}</p>}
            <TradeCards items={offer.items} ownSide={sender ? "offered" : "requested"} onOpenCard={onOpenCard} />
            <p className="text-xs text-zinc-400">{t.created} <time dateTime={new Date(offer.createdAt * 1000).toISOString()}>{date.format(offer.createdAt * 1000)}</time></p>
            <p className="text-sm text-zinc-300">{t.expires} <time dateTime={new Date(offer.expiresAt * 1000).toISOString()}>{date.format(offer.expiresAt * 1000)}</time></p>
            {offer.status === "pending" && <>
              <p className="text-sm font-bold text-dl-text">{sender ? t.awaitingOther : t.awaitingYou}</p>
              {!sender && <p className="text-sm text-zinc-300">{t.conditions}</p>}
              <div className="flex flex-wrap gap-2">
                {!sender && <button type="button" disabled={!!busy} onClick={() => act(offer.id, "accept")} className={primaryBtn}>{busy === offer.id ? t.working : t.accept}</button>}
                {!sender && <button type="button" disabled={!!busy} className={`${pill(false)} disabled:opacity-50`} onClick={() => { void startDraft(offer.sender.handle ?? offer.sender.id, offer.items.find((item) => item.side === "offered")?.playerId ?? "", offer.items.find((item) => item.side === "requested")?.playerId ?? "", offer); }}>{t.counter}</button>}
                <button type="button" disabled={!!busy} onClick={() => act(offer.id, sender ? "cancel" : "decline")} className={`${pill(false)} disabled:cursor-wait disabled:opacity-50`}>{sender ? t.cancel : t.decline}</button>
              </div>
            </>}
          </article>
        );
      })}
      {page?.next && <button type="button" disabled={!!busy} onClick={more} className={`${primaryBtn} self-center`}>{busy === "more" ? t.working : t.more}</button>}
    </section>
  );
}

function TradeCards({ items, ownSide, onOpenCard }: { items: TradeItem[]; ownSide: TradeSide; onOpenCard: (id: string) => void }) {
  const t = useT(S);
  const { players } = useData();
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      {[ownSide, ownSide === "offered" ? "requested" : "offered"].map((side, index) => (
        <div key={side} className="flex min-w-0 flex-col items-center gap-3">
          <h3 className="text-sm font-bold text-zinc-300">{index === 0 ? t.give : t.receive}</h3>
          {items.filter((item) => item.side === side).map((item) => (
            <Card key={item.player.id} player={item.player} variant="medium" onOpen={players.some((player) => player.id === item.playerId) ? () => onOpenCard(item.playerId!) : undefined} />
          ))}
        </div>
      ))}
    </div>
  );
}
