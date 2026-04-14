import { useEffect, useMemo, useState } from 'react';
import { supabase } from './lib/supabaseClient';
import type { Match, Team } from './types';

type Standing = {
  team: Team;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
  points: number;
};

const computeStandings = (teams: Team[], matches: Match[]): Standing[] => {
  const table = new Map<number, Standing>();
  teams.forEach((team) => {
    table.set(team.id, {
      team,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDiff: 0,
      points: 0,
    });
  });

  matches.forEach((match) => {
    if (match.home_score === null || match.away_score === null) return;
    const home = table.get(match.home_team_id);
    const away = table.get(match.away_team_id);
    if (!home || !away) return;

    home.played += 1;
    away.played += 1;
    home.goalsFor += match.home_score;
    home.goalsAgainst += match.away_score;
    away.goalsFor += match.away_score;
    away.goalsAgainst += match.home_score;

    if (match.home_score > match.away_score) {
      home.won += 1;
      away.lost += 1;
      home.points += 3;
    } else if (match.home_score < match.away_score) {
      away.won += 1;
      home.lost += 1;
      away.points += 3;
    } else {
      home.drawn += 1;
      away.drawn += 1;
      home.points += 1;
      away.points += 1;
    }
  });

  return Array.from(table.values()).map((item) => ({
    ...item,
    goalDiff: item.goalsFor - item.goalsAgainst,
  }))
    .sort((a, b) =>
      b.points - a.points || b.goalDiff - a.goalDiff || b.goalsFor - a.goalsFor || a.team.name.localeCompare(b.team.name),
    );
};

const formatDate = (dateString: string) => {
  return new Intl.DateTimeFormat('it-IT', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
};

const App = () => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const { data: teamsData, error: teamError } = await supabase.from('teams').select('*');
        if (teamError) {
          throw teamError;
        }

        const { data: matchesData, error: matchError } = await supabase
          .from('matches')
          .select('*')
          .order('date', { ascending: true });
        if (matchError) {
          throw matchError;
        }

        setTeams((teamsData ?? []) as Team[]);
        setMatches((matchesData ?? []) as Match[]);
      } catch (loadError) {
        setError('Impossibile caricare i dati. Controlla la configurazione Supabase.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const standings = useMemo(() => computeStandings(teams, matches), [teams, matches]);
  const logoFor = (teamId: number) => teams.find((team) => team.id === teamId)?.logo_url;
  const getName = (teamId: number) => teams.find((team) => team.id === teamId)?.name ?? 'Sconosciuta';

  const upcomingMatches = useMemo(
    () => matches.filter((match) => match.home_score === null || match.away_score === null),
    [matches],
  );

  const finishedMatches = useMemo(
    () => matches.filter((match) => match.home_score !== null && match.away_score !== null),
    [matches],
  );

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 rounded-3xl bg-gradient-to-r from-slate-900 to-slate-700 p-8 text-white shadow-xl shadow-slate-500/10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="mb-4 inline-flex rounded-full bg-slate-800/80 px-4 py-2 text-sm uppercase tracking-[0.24em] text-slate-300">
                Torneo locale di calcetto
              </p>
              <h1 className="text-4xl font-semibold sm:text-5xl">Classifica & Calendario</h1>
              <p className="mt-4 max-w-2xl text-slate-200 sm:text-lg">
                Visualizza lo stato del torneo, le partite disputate e quelle ancora da giocare con un design moderno e semplice.
              </p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/10 p-6 backdrop-blur-xl sm:w-80">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-300">Aggiornamenti</p>
              <p className="mt-4 text-2xl font-semibold">{teams.length} squadre</p>
              <p className="mt-2 text-slate-200">Dati sincronizzati con Supabase</p>
            </div>
          </div>
        </header>

        {loading ? (
          <div className="rounded-3xl bg-white p-10 shadow-lg shadow-slate-200/60">
            <p className="text-center text-lg font-medium">Caricamento dati...</p>
          </div>
        ) : error ? (
          <div className="rounded-3xl bg-rose-50 p-8 text-rose-700 shadow-lg shadow-rose-100/70">
            <p className="font-semibold">Errore</p>
            <p className="mt-2">{error}</p>
          </div>
        ) : (
          <section className="grid gap-8 xl:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-8">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="card bg-white shadow-sm">
                  <div className="card-body">
                    <h2 className="card-title">Squadre</h2>
                    <p className="text-3xl font-semibold">{teams.length}</p>
                  </div>
                </div>
                <div className="card bg-white shadow-sm">
                  <div className="card-body">
                    <h2 className="card-title">Partite giocate</h2>
                    <p className="text-3xl font-semibold">{finishedMatches.length}</p>
                  </div>
                </div>
                <div className="card bg-white shadow-sm">
                  <div className="card-body">
                    <h2 className="card-title">Partite da giocare</h2>
                    <p className="text-3xl font-semibold">{upcomingMatches.length}</p>
                  </div>
                </div>
              </div>

              <div className="overflow-hidden rounded-3xl bg-white shadow-lg">
                <div className="border-b border-slate-200 px-6 py-5">
                  <h2 className="text-xl font-semibold">Classifica</h2>
                  <p className="mt-1 text-sm text-slate-500">Ordine basato su punti, differenza reti e gol fatti.</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-sm">
                    <thead className="bg-slate-50 text-slate-700">
                      <tr>
                        <th className="px-6 py-4 text-left font-semibold">#</th>
                        <th className="px-6 py-4 text-left font-semibold">Squadra</th>
                        <th className="px-6 py-4 text-right font-semibold">P</th>
                        <th className="px-6 py-4 text-right font-semibold">W</th>
                        <th className="px-6 py-4 text-right font-semibold">D</th>
                        <th className="px-6 py-4 text-right font-semibold">L</th>
                        <th className="px-6 py-4 text-right font-semibold">GF</th>
                        <th className="px-6 py-4 text-right font-semibold">GA</th>
                        <th className="px-6 py-4 text-right font-semibold">DR</th>
                        <th className="px-6 py-4 text-right font-semibold">Pt</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {standings.map((row, index) => (
                        <tr key={row.team.id} className="hover:bg-slate-50">
                          <td className="px-6 py-4 font-medium text-slate-700">{index + 1}</td>
                          <td className="px-6 py-4 flex items-center gap-3">
                            {logoFor(row.team.id) ? (
                              <img src={logoFor(row.team.id)} alt={row.team.name} className="h-9 w-9 rounded-full object-cover" />
                            ) : (
                              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500">{row.team.name[0]}</div>
                            )}
                            <span>{row.team.name}</span>
                          </td>
                          <td className="px-6 py-4 text-right text-slate-600">{row.played}</td>
                          <td className="px-6 py-4 text-right text-green-600">{row.won}</td>
                          <td className="px-6 py-4 text-right text-amber-600">{row.drawn}</td>
                          <td className="px-6 py-4 text-right text-rose-600">{row.lost}</td>
                          <td className="px-6 py-4 text-right text-slate-600">{row.goalsFor}</td>
                          <td className="px-6 py-4 text-right text-slate-600">{row.goalsAgainst}</td>
                          <td className="px-6 py-4 text-right text-slate-800">{row.goalDiff}</td>
                          <td className="px-6 py-4 text-right font-semibold text-slate-900">{row.points}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
                <h2 className="text-xl font-semibold">Partite prossime</h2>
                <p className="mt-2 text-sm text-slate-500">Imposta le date e segui lo svolgimento del torneo.</p>
                <div className="mt-6 space-y-4">
                  {upcomingMatches.length > 0 ? (
                    upcomingMatches.map((match) => (
                      <div key={match.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                        <p className="text-sm uppercase tracking-[0.24em] text-slate-400">{formatDate(match.date)}</p>
                        <div className="mt-3 flex items-center justify-between gap-4">
                          <div className="text-lg font-semibold">{getName(match.home_team_id)}</div>
                          <span className="text-slate-500">vs</span>
                          <div className="text-lg font-semibold">{getName(match.away_team_id)}</div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-500">Nessuna partita in programma.</p>
                  )}
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
                <h2 className="text-xl font-semibold">Partite disputate</h2>
                <p className="mt-2 text-sm text-slate-500">Risultati aggiornati in tempo reale dal database Supabase.</p>
                <div className="mt-6 space-y-4">
                  {finishedMatches.length > 0 ? (
                    finishedMatches.map((match) => (
                      <div key={match.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                        <p className="text-sm uppercase tracking-[0.24em] text-slate-400">{formatDate(match.date)}</p>
                        <div className="mt-3 flex items-center justify-between gap-4">
                          <div className="text-base font-medium text-slate-700">{getName(match.home_team_id)}</div>
                          <div className="text-xl font-semibold text-slate-900">
                            {match.home_score} - {match.away_score}
                          </div>
                          <div className="text-base font-medium text-slate-700">{getName(match.away_team_id)}</div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-500">Ancora nessun risultato registrato.</p>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default App;
