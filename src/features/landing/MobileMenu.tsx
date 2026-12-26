'use client';
import { useRef } from 'react';
import { Cross, List } from './icons';

/** Section links on phones. A native <details>, so it also opens without JavaScript. */
export default function MobileMenu({
  label,
  menu,
  items,
}: {
  label: string;
  menu: string;
  items: { href: string; text: string }[];
}) {
  const root = useRef<HTMLDetailsElement>(null);
  const close = () => root.current?.removeAttribute('open');
  return (
    <details
      className="lp-menu"
      ref={root}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        close();
        root.current?.querySelector('summary')?.focus();
      }}
    >
      <summary aria-label={menu}>
        <List size={24} weight="bold" aria-hidden="true" className="lp-menu-open" />
        <Cross size={24} weight="bold" aria-hidden="true" className="lp-menu-close" />
      </summary>
      <nav aria-label={label}>
        {items.map(({ href, text }) => (
          <a key={href} href={href} onClick={close}>
            {text}
          </a>
        ))}
      </nav>
    </details>
  );
}
