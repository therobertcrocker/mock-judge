import type { Contest, Entrant } from '../types/models';

function v(x: unknown) {
  if (x === null || x === undefined) return '';
  return String(x);
}

function csvEscape(s: string) {
  if (s.includes('"')) s = s.replace(/"/g, '""');
  // wrap in quotes if it contains comma, quote, or newline
  if (/[",\n]/.test(s)) return `"${s}"`;
  return s;
}

function row(fields: (string | number | null | undefined)[]) {
  return fields.map((f) => csvEscape(v(f))).join(',');
}

export function contestToCSV(contest: Contest) {
  const header = row([
    'contest_name',
    'contest_date',
    'contest_round',
    'entrant_id',
    'bib',
    'primary_name',
    'partner_name',
    'notes',
    'score',
  ]);

  const lines = [header];

  const scores = contest.scores || {};
  (contest.entrants as Entrant[]).forEach((e) => {
    const score = scores[e.id] ?? '';
    lines.push(
      row([
        contest.name,
        contest.dateISO,
        contest.round,
        e.id,
        e.bib ?? '',
        e.primaryName ?? '',
        e.partnerName ?? '',
        e.notes ?? '',
        score,
      ])
    );
  });

  return lines.join('\n');
}

export function suggestFileName(contest: Contest) {
  const safe = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  return `${safe(contest.name)}_${contest.dateISO}_${contest.round}.csv`;
}
