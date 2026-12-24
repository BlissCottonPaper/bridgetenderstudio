import { CTAButton } from './CTAButton';
import { LanternRule } from './LanternRule';
import { HOME } from '@/lib/copy';

/**
 * The homepage hero — cinematic bridge/lantern artwork behind the studio's
 * opening statement. Warm, mysterious, handcrafted, inviting.
 */
export function Hero() {
  const { eyebrow, cta, secondCta } = HOME.hero;

  return (
    <section className="relative isolate flex min-h-[92vh] items-end overflow-hidden">
      {/* Cinematic artwork */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/hero.png"
        alt="A lantern-lit bridge crossing into the mist"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-[57%_50%] brightness-[1.35]"
      />
      {/* The picture stays bright on top; only the ground under the words is dark. */}
      <div
        className="absolute inset-0 -z-10"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(to bottom, rgba(10,8,6,0.1), transparent 25%, transparent 42%, rgba(10,8,6,0.72) 62%, rgba(10,8,6,0.9) 82%, #0a0806 100%)',
        }}
      />

      <div className="mx-auto w-full max-w-4xl px-5 pb-12 pt-[46vh] text-center sm:px-8">
        <p className="animate-fade-up font-display text-[0.7rem] uppercase tracking-[0.3em] text-ember [text-shadow:0_0_8px_#0a0806,0_0_16px_#0a0806] sm:text-xs sm:tracking-[0.4em]">
          {eyebrow}
        </p>

        <LanternRule short className="mx-auto mt-3" />

        <h1 className="mt-4 animate-fade-up font-body text-3xl font-medium leading-[1.2] tracking-wide text-parchment sm:text-4xl lg:text-[2.7rem]">
          BridgeTender Studio helps ideas <span className="text-ember">find form.</span>
        </h1>
        <p className="mx-auto mt-3 max-w-3xl text-balance font-body text-xl leading-snug text-parchment sm:text-2xl">
          We make handmade paper, tabletop games and digital tools for self‑reflection.
        </p>

        <div className="mt-7 flex animate-fade-up flex-col items-center justify-center gap-4 sm:flex-row">
          <CTAButton href={cta.href} variant="primary" className="px-10 py-3.5 text-[0.95rem]">
            {cta.label}
          </CTAButton>
          <CTAButton href={secondCta.href} variant="secondary" className="bg-void/60 py-3.5">
            {secondCta.label}
          </CTAButton>
        </div>
      </div>
    </section>
  );
}
