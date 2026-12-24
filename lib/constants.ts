/**
 * Single source of truth for names, routes, and navigation.
 * Marc will iterate on language — keep user-facing strings here and in lib/copy.ts.
 */

// The platform is Lantern — capital L, one word, no "The".
// "Game development" is a pathway within Lantern, not the brand.
export const PLATFORM_NAME = 'Lantern';

// The studio that tends the crossing where ideas find their way into the world.
export const STUDIO_NAME = 'BridgeTender Studio';

// Public maker's mark — scoped to public pages, never forced into utility/auth screens.
export const MAKERS_MARK = 'From the mind of Marc Simmons';

export const CONTACT_EMAIL = 'hello@bridgetenderstudio.com';

export const ROUTES = {
  home: '/',
  ourWork: '/our-work',
  play: '/play',
  harmony: '/play/harmony',
  lantern: '/lantern',
  workWithUs: '/work-with-us',
  theStudio: '/the-studio',
  signIn: '/sign-in',
  getStarted: '/lantern#beta',
  privacy: '/privacy',
} as const;

// Where the Lantern beta signup posts. A Cloudflare Pages Function (see
// /functions/api/lantern-signup.js) serves this alongside the static export.
export const LANTERN_SIGNUP_ENDPOINT = '/api/lantern-signup';

// Locked six-item primary navigation.
export const NAV_ITEMS: { label: string; href: string; beta?: boolean }[] = [
  { label: 'Home', href: ROUTES.home },
  { label: 'Our Work', href: ROUTES.ourWork },
  { label: 'Play', href: ROUTES.play },
  { label: `${PLATFORM_NAME} (Waitlist)`, href: ROUTES.lantern, beta: true },
  { label: 'Work With Us', href: ROUTES.workWithUs },
  { label: 'The Studio', href: ROUTES.theStudio },
];

// Nav call-to-action buttons.
export const NAV_CTAS = {
  // The button on Home and Our Work.
  playHarmony: { label: 'Play Harmony', href: ROUTES.harmony },
  // Authentication placeholder now; Lantern login when available.
  signIn: { label: 'Sign In', href: ROUTES.signIn },
  // Lantern beta signup.
  getStarted: { label: 'Join the Waitlist', href: ROUTES.getStarted },
} as const;
