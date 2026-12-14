'use client';

import { useState, type KeyboardEvent, type MouseEvent } from 'react';

const links = [
  ['/', 'Início'],
  ['/#como-funciona', 'Como funciona'],
  ['/#servicos', 'Serviços'],
  ['/consultar', 'Consultar validade'],
  ['/sobre', 'Sobre nós'],
];

export default function SiteHeader({ current, onHome }: { current?: string; onHome?: (href: string) => void }) {
  const [open, setOpen] = useState(false);

  function followLink(event: MouseEvent<HTMLAnchorElement>, href: string) {
    setOpen(false);
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (onHome && (href === '/' || href.startsWith('/#')) && window.location.pathname === '/') {
      event.preventDefault();
      onHome(href);
    }
  }

  function closeOnEscape(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape' && open) {
      setOpen(false);
      event.currentTarget.querySelector<HTMLButtonElement>('.mobileMenuToggle')?.focus();
    }
  }

  return (
    <header className="siteHeader" onKeyDown={closeOnEscape}>
      <a className="skipLink" href="#conteudo">Ir para o conteúdo</a>
      <nav className="nav" aria-label="Navegação principal">
        <a className="brand" href="/" onClick={event => followLink(event, '/')}>
          <span className="logo"><img src="/assets/file-text-3.svg" alt="" /></span>
          Atestado Rápido
        </a>
        <div className="navlinks">
          {links.map(([href, label]) => <a href={href} key={href} onClick={event => followLink(event, href)} aria-current={current === href ? 'page' : undefined}>{label}</a>)}
        </div>
        <a className="primary small navAction" href="/solicitar" aria-current={current === '/solicitar' ? 'page' : undefined}>Solicitar agora <span aria-hidden="true">→</span></a>
        <button type="button" className="mobileMenuToggle" aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(value => !value)}>
          <span className={open ? 'hamburger open' : 'hamburger'} aria-hidden="true"><i /><i /><i /></span>
        </button>
      </nav>
      <nav id="mobile-menu" className="mobileMenu" aria-label="Navegação móvel" hidden={!open}>
        {links.map(([href, label]) => <a href={href} key={href} onClick={event => followLink(event, href)} aria-current={current === href ? 'page' : undefined}>{label}</a>)}
        <a className="primary" href="/solicitar" onClick={() => setOpen(false)}>Solicitar agora <span aria-hidden="true">→</span></a>
      </nav>
    </header>
  );
}
