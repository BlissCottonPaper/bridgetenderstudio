import Link from 'next/link';
import Script from 'next/script';
import type { Game } from '@/lib/games';
import { HARMONY_ART_NOTE } from '@/lib/copy';
import s from './HarmonyPage.module.css';

type Table = { mode: string; art: string; kind: string; players: string; journey: string; rules?: string };

// Within and Between are the core games. The other three grow from them.
const CORE: Table[] = [
  { mode: 'Within', art: 'moon', kind: 'Solo', players: 'One player', journey: 'A quiet journey inward.', rules: '/harmony/within.pdf' },
  { mode: 'Between', art: 'lantern', kind: '1v1', players: 'Two players, competitive', journey: 'Two travelers, one sky.', rules: '/harmony/between.pdf' },
];
const VARIATIONS: Table[] = [
  { mode: 'Beside', art: 'cairn', kind: 'Co-op', players: 'Two players, together', journey: 'Two travelers, helping each other home.' },
  { mode: 'Across', art: 'bridge', kind: '2v2', players: 'Four players, partners', journey: 'Partners reach across the table and travel as one.' },
  { mode: 'Among', art: 'field', kind: 'Free for all', players: 'Four players, competitive', journey: 'Many paths cross. Each traveler finds their own way.' },
];

function TableCard({ table }: { table: Table }) {
  const { mode, art, kind, players, journey, rules } = table;
  return (
    <article className={s.card}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/harmony/menu/${art}.webp`} alt="" />
      <div className={s.words}>
        <h3>
          {/* The dots repeat what the words below say, so screen readers skip them. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={s.mark} src={`/harmony/marks/${mode.toLowerCase()}.svg`} alt="" />
          {mode}
        </h3>
        <p className={s.kind}>{kind}</p>
        <p className={s.players}>{players}</p>
        <p className={s.journey}>{journey}</p>
        <p className={s.links}>
          {/* This link covers the whole card, so a tap anywhere opens the table. */}
          <a className={s.play} href={`/harmony/table?mode=${mode.toLowerCase()}`}>
            Play {mode} <span aria-hidden="true">→</span>
          </a>
          {rules && (
            <a className={s.rules} href={rules} aria-label={`${mode} rules (PDF)`}>
              Rules
            </a>
          )}
        </p>
      </div>
    </article>
  );
}

/** Harmony's one page: what it is, every table to play at, and the signup. */
export function HarmonyPage({ game }: { game: Game }) {
  return (
    <div className={s.page}>
      <div className={s.scene} aria-hidden="true" />
      <div className={s.inner}>
        <Link href="/play" className={s.back}>
          ← All games
        </Link>

        <header className={s.top}>
          <h1>
            {game.name} <small>Working title</small>
          </h1>
          <p className={s.lead}>A quiet card game of landscapes, seasons and balance.</p>
          <p className={s.walk}>Life’s about the journey. Walk this one alone, side by side, or in good company.</p>
          <p className={s.free}>Play free in your browser. The computer fills the other seats.</p>
        </header>

        <section aria-label="Choose your table">
          <div className={s.core}>
            {CORE.map((t) => (
              <TableCard key={t.mode} table={t} />
            ))}
          </div>
          <h2 className={s.rule}>Variations</h2>
          <div className={s.more}>
            {VARIATIONS.map((t) => (
              <TableCard key={t.mode} table={t} />
            ))}
          </div>
          <p className={s.note}>Each variation has its rules at the table, under Rules.</p>
        </section>

        <section className={s.about}>
          <p>{game.description}</p>
          <p className={s.artNote}>{HARMONY_ART_NOTE}</p>
        </section>

        <div style={{ scrollMarginTop: 100 }} id="harmony-signup" />
        <Script src="/harmony/signup.js" />
      </div>
    </div>
  );
}
