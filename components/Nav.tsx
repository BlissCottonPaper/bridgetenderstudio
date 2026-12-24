'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NAV_ITEMS, NAV_CTAS, PLATFORM_NAME, STUDIO_NAME, ROUTES } from '@/lib/constants';
function isActive(pathname: string, href: string) {
  if (href === ROUTES.home) return pathname === '/';
  return pathname.startsWith(href.split('#')[0]);
}

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const action = pathname === '/' || pathname.startsWith(ROUTES.ourWork) ? NAV_CTAS.playHarmony : NAV_CTAS.getStarted;

  // Close the mobile menu on route change.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock scroll while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header className="bt-bar sticky top-0 z-50" onKeyDown={e => {
      if (e.key === 'Escape' && open) {
        setOpen(false);
        document.getElementById('bt-toggle')?.focus();
      }
    }}>
      <nav className="bt-row" aria-label="Primary">
        <Link className="bt-brand" href={ROUTES.home} aria-label={`${STUDIO_NAME} - home`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/favicon-64x64.png" alt="" width={36} height={36} />
          BridgeTender
        </Link>
        <button id="bt-toggle" type="button" aria-expanded={open} aria-controls="bt-links"
          onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
        <div id="bt-links" onClick={() => setOpen(false)}>
          {NAV_ITEMS.map(item => (
            <Link key={item.href} href={item.href} aria-current={isActive(pathname, item.href) ? 'page' : undefined}>
              {item.beta ? <>{PLATFORM_NAME}<span>Waitlist</span></> : item.label}
            </Link>
          ))}
          {pathname.startsWith("/play/harmony") ? <a className="bt-action" href="#harmony-signup">Join the Harmony list</a> : <Link className="bt-action" href={action.href}>{action.label}</Link>}
        </div>
      </nav>
    </header>
  );
}
