"use client";
import Link from "next/link";
import PlayerClub, { type PlayerClubMetadata } from "@/components/events/PlayerClub";
import { useEffect, useState } from "react";
import { supabaseBrowser as db } from "@/lib/supabase-browser";
type Player = PlayerClubMetadata & {
  player_id: string;
  class_id: string;
  name: string;
  participation: string;
};
type Event = {
  id: string;
  name: string;
  description: string;
  location: string;
  address: string;
  country: string;
  timezone: string;
  starts_at: string;
  finished_at: string | null;
  rounds: number;
  holes_per_round: number;
  putts_per_hole: number;
  start_method: string;
  registration_deadline: string;
  registration_open: boolean;
  registration_opens_at: string | null;
  registration_state: {
    status: "unpublished" | "scheduled" | "open" | "closed" | "full";
    server_now: string;
    next_transition_at: string | null;
  };
  capacity: number;
  player_count: number;
  classes: { id: string; name: string }[];
  players: Player[];
};
type Group = {
  id: string;
  number: number;
  starts_at: string;
  start_hole: number;
  players: { id: string; name: string; class_id: string }[];
};
type Result = Player & {
  group_id: string | null;
  place: number | null;
  hits: number;
  recorded: number;
  total: number;
};
type Card = {
  group_number: number;
  revision: number;
  rounds: number;
  holes: number;
  putts: number;
  finished_at: string | null;
  players: { id: string; name: string }[];
  scores: { player_id: string; round: number; hole: number; hits: number }[];
};
const panel = "rounded-2xl border border-slate-700 bg-slate-900/60 p-5 sm:p-6";
const button =
  "rounded-xl border border-slate-600 px-4 py-2 text-sm font-semibold text-[#E6C477] hover:bg-slate-800";
async function rpc(name: string, args: Record<string, unknown>) {
  const { data, error } = await db.rpc(name, args);
  if (error) throw error;
  return data;
}
function message(e: unknown) {
  return (
    (e as { message?: string }).message ?? "Could not refresh. Please retry."
  );
}
export default function SingleCompetition({ id }: { id: string }) {
  const [event, setEvent] = useState<Event | null>(null),
    [groups, setGroups] = useState<Group[]>([]),
    [results, setResults] = useState<Result[]>([]),
    [tab, setTab] = useState("Info"),
    [error, setError] = useState(""),
    [retry, setRetry] = useState(0),
    [selected, setSelected] = useState<{
      group: string;
      player?: string;
    } | null>(null);
  useEffect(() => {
    let active = true,
      version = 0;
    let registrationTimer: ReturnType<typeof setTimeout> | undefined;
    const refresh = async (registrationOnly = false): Promise<void> => {
      clearTimeout(registrationTimer);
      const v = ++version;
      try {
        const [events, g, r] = await Promise.all([
          rpc("get_putting_tournament_registration_v2", { p_id: id }).then(value => [value]),
          registrationOnly ? Promise.resolve(null) : rpc("get_putting_tournament_groups_v1", { p_id: id }),
          registrationOnly ? Promise.resolve(null) : rpc("get_putting_tournament_results_v1", {
            p_id: id,
            p_admin: false,
          }),
        ]);
        if (!active || v !== version) return;
        if (!events?.[0]) throw Error("Competition unavailable.");
        setEvent(events[0]);
        if (g) setGroups(g.groups);
        if (r) setResults(r.players);
        const state = events[0].registration_state;
        const delay = state?.next_transition_at
          ? Date.parse(state.next_transition_at) - Date.parse(state.server_now)
          : NaN;
        if (Number.isFinite(delay) && delay > 0) {
          registrationTimer = setTimeout(() => void refresh(true), Math.min(delay + 100, 2147483647));
        }
        setError("");
      } catch (e) {
        if (active && v === version) {
          setEvent(null);
          setGroups([]);
          setResults([]);
          setSelected(null);
          setError(message(e));
        }
      }
    };
    const sync = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    sync();
    const channel = db
      .channel("single-web:" + id)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "putting_tournament_scorecards",
          filter: "tournament_id=eq." + id,
        },
        sync,
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "putting_tournament_publication_changes",
          filter: "tournament_id=eq." + id,
        },
        sync,
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") sync();
      });
    window.addEventListener("online", sync);
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      active = false;
      clearTimeout(registrationTimer);
      version++;
      void db.removeChannel(channel);
      window.removeEventListener("online", sync);
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [id, retry]);
  const registrationNorwegian = typeof document !== "undefined" && /^(nb|nn|no)(-|$)/i.test(document.documentElement.lang);
  const registrationLabels = registrationNorwegian
    ? { unpublished: "Upublisert", scheduled: "Planlagt", open: "Påmeldingen er åpen", closed: "Påmeldingen er stengt", full: "Fullt påmeldt" }
    : { unpublished: "Unpublished", scheduled: "Scheduled", open: "Registration Open", closed: "Registration Closed", full: "Registration Full" };
  const registrationTime = (value: string) => {
    const date = new Date(value), locale = registrationNorwegian ? "nb-NO" : "en-GB";
    const zone = event?.timezone ?? "UTC";
    return new Intl.DateTimeFormat(locale, { timeZone: zone, day: "numeric", month: "short", year: "numeric" }).format(date)
      + " · " + new Intl.DateTimeFormat(locale, { timeZone: zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date);
  };
  const time = (value: string) =>
    new Date(value).toLocaleString("en-GB", {
      timeZone: event?.timezone ?? "UTC",
      dateStyle: "medium",
      timeStyle: "short",
    });
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 text-slate-300 sm:px-6">
      <Link href="/tournaments" className="text-blue-300">
        Back to Events
      </Link>
      {error && (
        <div role="alert" className={panel}>
          <p className="text-rose-300">{error}</p>
          <button className={button} onClick={() => setRetry((n) => n + 1)}>
            Retry
          </button>
        </div>
      )}
      {!event ? (
        <p>
          {error
            ? "Competition unavailable. It may no longer be published."
            : "Loading Single Competition..."}
        </p>
      ) : (
        <>
          {event.finished_at && (
            <div
              role="status"
              className="rounded-2xl border border-[#E6C477] bg-slate-900 p-5 text-xl font-bold text-[#E6C477]"
            >
              Finished
            </div>
          )}
          <header className={panel}>
            <p className="font-semibold text-[#E6C477]">Single Competition</p>
            <h1 className="mt-3 text-3xl font-bold text-white">{event.name}</h1>
            <p className="mt-3">
              {time(event.starts_at)} ? {event.timezone}
            </p>
            <p>
              {event.location} ? {event.country}
            </p>
          </header>
          <nav className="flex flex-wrap gap-2" aria-label="Event sections">
            {["Info", "Players", "Groups", "Results"].map((t) => (
              <button
                key={t}
                aria-pressed={tab === t}
                className={button + (tab === t ? " bg-slate-700" : "")}
                onClick={() => {
                  setTab(t);
                  setSelected(null);
                }}
              >
                {t}
              </button>
            ))}
          </nav>
          <section className={panel}>
            <h2 className="mb-4 text-xl font-bold text-white">
              {tab === "Results" ? "Live Results" : tab}
            </h2>
            {tab === "Info" && (
              <div className="space-y-4">
                <p className="whitespace-pre-wrap">{event.description}</p>
                <p>{event.address}</p>
                <p>
                  {event.rounds} rounds ? {event.holes_per_round} holes per
                  round ? {event.putts_per_hole} putts per hole ?{" "}
                  {event.start_method === "GOLF"
                    ? "Golf Start"
                    : "Shotgun Start"}
                </p>
                <p>
                  One hit = one point. Most total hits wins within each class.
                </p>
                <p>
                  {event.player_count}/{event.capacity} players · {event.registration_state ? registrationLabels[event.registration_state.status] : "—"}
                  {event.registration_opens_at && <>
                    <br />{registrationNorwegian ? "Åpner" : "Opens"}: {registrationTime(event.registration_opens_at)}
                  </>}
                  <br />
                  {registrationNorwegian ? "Påmeldingsfrist" : "Deadline"}: {registrationTime(event.registration_deadline)}
                </p>
                <p className="text-[#B7C9E3]">
                  Register, administer the competition and enter scores in the
                  ParPlay app.
                </p>
              </div>
            )}
            {tab === "Players" &&
              event.classes.map((c) => (
                <div key={c.id} className="mb-5">
                  <h3 className="font-bold text-[#E6C477]">{c.name}</h3>
                  {event.players
                    .filter((p) => p.class_id === c.id)
                    .map((p) => (
                      <p
                        className="border-t border-slate-800 py-3"
                        key={p.player_id}
                      >
                        {p.name}
                        <PlayerClub player={p} />
                        {p.participation !== "ACTIVE"
                          ? " ? " + p.participation
                          : ""}
                      </p>
                    ))}
                </div>
              ))}
            {tab === "Groups" &&
              (!groups.length ? (
                <p>Groups have not been published yet.</p>
              ) : (
                groups.map((g) => (
                  <div
                    key={g.id}
                    className="mb-4 rounded-xl border border-slate-700 p-4"
                  >
                    <h3 className="font-bold text-white">Group {g.number}</h3>
                    <p>
                      {time(g.starts_at)} ? Start hole {g.start_hole}
                    </p>
                    {g.players.map((p) => (
                      <p key={p.id}>{p.name}</p>
                    ))}
                    <button
                      className={button + " mt-3"}
                      onClick={() => setSelected({ group: g.id })}
                    >
                      View scorecard
                    </button>
                  </div>
                ))
              ))}
            {tab === "Results" &&
              event.classes.map((c) => (
                <div key={c.id} className="mb-6">
                  <h3 className="mb-3 font-bold text-[#E6C477]">{c.name}</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr>
                          <th className="p-2">Place</th>
                          <th>Player</th>
                          <th>Progress</th>
                          <th>Hits</th>
                        </tr>
                      </thead>
                      <tbody>
                        {results
                          .filter((p) => p.class_id === c.id)
                          .map((p) => (
                            <tr
                              className="border-t border-slate-700"
                              key={p.player_id}
                            >
                              <td className="p-2">{p.place ?? "?"}</td>
                              <td>
                                <button
                                  className="py-3 text-white underline disabled:no-underline"
                                  disabled={!p.group_id}
                                  onClick={() =>
                                    setSelected({
                                      group: p.group_id!,
                                      player: p.player_id,
                                    })
                                  }
                                >
                                  {p.name}
                                </button>
                                <PlayerClub player={p} />
                                {p.participation !== "ACTIVE" && (
                                  <span> ? {p.participation}</span>
                                )}
                              </td>
                              <td>
                                {p.recorded}/{p.total}
                              </td>
                              <td className="font-bold text-[#E6C477]">
                                {p.hits}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
          </section>
          {selected && (
            <ReadCard
              key={selected.group}
              group={selected.group}
              player={selected.player}
              close={() => setSelected(null)}
            />
          )}
        </>
      )}
    </div>
  );
}
function ReadCard({
  group,
  player,
  close,
}: {
  group: string;
  player?: string;
  close: () => void;
}) {
  const [card, setCard] = useState<Card | null>(null),
    [round, setRound] = useState(1),
    [error, setError] = useState(""),
    [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true,
      version = 0;
    const refresh = async () => {
      const v = ++version;
      try {
        const c: Card = await rpc("get_putting_tournament_scorecard_v1", {
          p_group: group,
        });
        if (active && v === version) {
          setCard((old) => (!old || c.revision >= old.revision ? c : old));
          setError("");
        }
      } catch (e) {
        if (active && v === version) setError(message(e));
      }
    };
    const sync = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    sync();
    const channel = db
      .channel("single-card:" + group)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "putting_tournament_scorecards",
          filter: "group_id=eq." + group,
        },
        sync,
      )
      .subscribe((s) => {
        if (s === "SUBSCRIBED") sync();
      });
    window.addEventListener("focus", sync);
    window.addEventListener("online", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      active = false;
      version++;
      void db.removeChannel(channel);
      window.removeEventListener("focus", sync);
      window.removeEventListener("online", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [group, retry]);
  return (
    <section aria-label="Read-only scorecard" className={panel}>
      <button className={button} onClick={close}>
        Close scorecard
      </button>
      {error && (
        <p role="alert" className="text-rose-300">
          {error}
          <button className={button} onClick={() => setRetry((n) => n + 1)}>
            Retry
          </button>
        </p>
      )}
      {card && (
        <>
          <h2 className="my-4 text-xl font-bold text-white">
            Group {card.group_number} ?{" "}
            {card.finished_at ? "Finished" : "Playing"} ? Read only
          </h2>
          <label>
            Round{" "}
            <select
              className="rounded bg-slate-800 p-2 text-white"
              value={round}
              onChange={(e) => setRound(Number(e.target.value))}
            >
              {Array.from({ length: card.rounds }, (_, i) => (
                <option key={i} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </label>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  <th>Player</th>
                  {Array.from({ length: card.holes }, (_, i) => (
                    <th className="p-2" key={i}>
                      {i + 1}
                    </th>
                  ))}
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {card.players.map((p) => (
                  <tr
                    className={
                      "border-t border-slate-700 " +
                      (p.id === player ? "text-[#E6C477]" : "")
                    }
                    key={p.id}
                  >
                    <td className="py-3">{p.name}</td>
                    {Array.from({ length: card.holes }, (_, i) => (
                      <td className="p-2" key={i}>
                        {card.scores.find(
                          (s) =>
                            s.player_id === p.id &&
                            s.round === round &&
                            s.hole === i + 1,
                        )?.hits ?? "?"}
                      </td>
                    ))}
                    <td>
                      {card.scores
                        .filter((s) => s.player_id === p.id)
                        .reduce((n, s) => n + s.hits, 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
