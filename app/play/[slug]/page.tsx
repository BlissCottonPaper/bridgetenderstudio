import Script from 'next/script';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Section } from '@/components/Section';
import { LanternRule } from '@/components/LanternRule';
import { CTAButton } from '@/components/CTAButton';
import { GAMES } from '@/lib/games';

// Every game in the roster gets a statically generated home page.
export function generateStaticParams() {
  return Object.keys(GAMES).map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const game = GAMES[params.slug];
  if (!game) return {};
  return {
    title: `${game.name} — ${game.tagline}`,
    description: game.hook,
    openGraph: {
      title: game.name + ' — ' + game.tagline,
      description: 'Play free in your browser.',
      images: [{ url: game.image, alt: game.name }],
    },
    twitter: { title: game.name + ' — ' + game.tagline, description: 'Play free in your browser.', card: 'summary_large_image', images: [game.image] },
  };
}

export default function GameHomePage({ params }: { params: { slug: string } }) {
  const game = GAMES[params.slug];
  if (!game) notFound();

  return (
    <>
      {/* Slim breadcrumb bar — kept off the artwork so the banner stays immersive. */}
      <div className="border-b border-stone/60 bg-void/70">
        <div className="mx-auto max-w-5xl px-5 py-3 sm:px-8">
          <Link
            href="/play"
            className="font-display text-[0.72rem] uppercase tracking-[0.2em] text-parchment/70 transition-colors hover:text-ember"
          >
            ← All games
          </Link>
        </div>
      </div>

      {/* The game's face — the whole key-art, shown contained so nothing crops. */}
      <section className="mx-auto max-w-4xl px-5 pt-8 sm:px-8">
        <div className="overflow-hidden rounded-md border border-stone bg-[#0c110d] shadow-lantern">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={game.image}
            alt={`${game.name} — ${game.tagline}`}
            className="block w-full"
          />
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <p className="font-display text-xs uppercase tracking-[0.32em] text-amber">
            {game.tagline}
          </p>
          <span className="rounded-sm border border-parchment/40 bg-amber/5 px-3 py-1 font-display text-[0.62rem] uppercase tracking-[0.16em] text-parchment">
            {game.status}
          </span>
        </div>
        {/* The key-art carries the title visually; keep an h1 for structure/SEO. */}
        <h1 className={game.slug === 'harmony' ? 'mt-4 text-center font-display text-xl text-ember' : 'sr-only'}>{game.name}{game.slug === 'harmony' && <span className="ml-3 font-body text-lg italic text-parchment">Working title</span>}</h1>
      </section>

      {/* The reading, then the threshold. */}
      <Section className="max-w-3xl text-center">
        <LanternRule short className="mx-auto" />
        <p className="mt-8 font-body text-xl leading-relaxed text-parchment/90 sm:text-2xl">
          {game.description}
        </p>

        {game.slug === 'harmony' ? (
          <div className="mt-6 font-body text-xl text-ember">
            Play free in your browser. The computer fills the other seats.
            <p className="mt-5"><a href="/harmony/table" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Play Harmony · Choose a table</a></p>
            <p className="mt-2 text-lg"><a className="underline underline-offset-4" href="/harmony/table?mode=beside">Beside</a> with a companion · <a className="underline underline-offset-4" href="/harmony/table?mode=across">Across</a> in pairs · <a className="underline underline-offset-4" href="/harmony/table?mode=among">Among</a> with four players</p>
            <div className="mt-6 grid gap-8 sm:grid-cols-2">
              <div className="flex flex-col"><a className="group" href="/harmony/table?mode=within" target="_blank" rel="noopener noreferrer">
                <span className="font-display text-lg tracking-wider group-hover:underline">HARMONY <em className="font-body text-3xl font-semibold text-parchment">Within</em></span>
                <span className="my-2 block font-display text-sm tracking-widest">ONE PLAYER</span>
                <span className="block italic text-parchment">A quiet journey through the changing landscape of your own decisions.</span>
              </a>
              <div className="mt-auto flex flex-wrap items-center justify-center gap-4 pt-5">
                <a className="rounded-sm bg-amber px-4 py-3 font-display text-sm uppercase tracking-wider text-void hover:bg-ember" href="/harmony/table?mode=within" target="_blank" rel="noopener noreferrer">Play Within</a>
                <a className="font-display text-sm uppercase tracking-wider underline underline-offset-4" href="/harmony/within.pdf">Within Rules</a>
              </div></div>
              <div className="flex flex-col"><a className="group" href="/harmony/table?mode=between" target="_blank" rel="noopener noreferrer">
                <span className="font-display text-lg tracking-wider group-hover:underline">HARMONY <em className="font-body text-3xl font-semibold text-parchment">Between</em></span>
                <span className="my-2 block font-display text-sm tracking-widest">TWO PLAYERS · VS COMPUTER</span>
                <span className="block italic text-parchment">Two paths unfold beneath the same sky.</span>
              </a>
              <div className="mt-auto flex flex-wrap items-center justify-center gap-4 pt-5">
                <a className="rounded-sm bg-amber px-4 py-3 font-display text-sm uppercase tracking-wider text-void hover:bg-ember" href="/harmony/table?mode=between" target="_blank" rel="noopener noreferrer">Play Between</a>
                <a className="font-display text-sm uppercase tracking-wider underline underline-offset-4" href="/harmony/between.pdf">Between Rules</a>
              </div></div>
            </div>
          </div>
        ) : (
        <div className="mt-6 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <CTAButton
            href={game.playHref} newTab ariaLabel="Play Harmony (opens in a new tab)"
            variant="primary"
            external
            className="px-10 py-4 text-base"
          >
            Play {game.name}
          </CTAButton>
          {game.rulesHref && (
            <CTAButton href={game.rulesHref} variant="secondary" external className="px-8">
              Read the Rules
            </CTAButton>
          )}
        </div>
        )}
        {game.slug === 'harmony' && <><div style={{scrollMarginTop:100}} id="harmony-signup" /><Script src="/harmony/signup.js" /></>}
      </Section>
    </>
  );
}
