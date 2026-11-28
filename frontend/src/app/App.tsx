import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router';
import { PerfumeListPage } from '../features/perfumes/PerfumeListPage';
import { PerfumeDetailPage } from '../features/perfumes/PerfumeDetailPage';

type World = 'book' | 'herbarium';

export function App() {
  const [world, setWorld] = useState<World>(() =>
    document.documentElement.dataset.world === 'herbarium' ? 'herbarium' : 'book');
  const location = useLocation();
  const previousPath = useRef(location.pathname);
  const title = world === 'book' ? 'A Book of Fragrances' : 'The Night Herbarium';

  useEffect(() => {
    document.documentElement.dataset.world = world;
    document.documentElement.style.colorScheme = world === 'book' ? 'light' : 'dark';
    try { localStorage.setItem('perfume-journal-world', world); } catch { /* Storage may be unavailable. */ }
  }, [world]);

  useEffect(() => {
    if (previousPath.current === location.pathname) return;
    previousPath.current = location.pathname;
    document.getElementById('main')?.focus();
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return <>
    <a className="skip-link" href="#main" onClick={(event) => {
      event.preventDefault();
      document.getElementById('main')?.focus();
      document.getElementById('main')?.scrollIntoView();
    }}>Skip to content</a>
    <div className="page">
      <header className="masthead">
        <Link className="identity" to="/perfumes" aria-label={`${title} — collection`}>
          <span className="monogram" aria-hidden="true">P<span>J</span></span>
          <span className="identity-name">{world === 'book' ? 'A Book of' : 'The Night'}<br />
            <i>{world === 'book' ? 'Fragrances' : 'Herbarium'}</i></span>
        </Link>
        <nav aria-label="Main navigation"><Link to="/perfumes"
          aria-current={location.pathname === '/perfumes' ? 'page' : undefined}>The collection</Link></nav>
        <div className="world-switch" role="group" aria-label="Appearance">
          <button type="button" aria-pressed={world === 'book'} onClick={() => setWorld('book')}>
            <span className="world-mark book-mark" aria-hidden="true" />Light book</button>
          <button type="button" aria-pressed={world === 'herbarium'} onClick={() => setWorld('herbarium')}>
            <span className="world-mark night-mark" aria-hidden="true" />Night herbarium</button>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Navigate to="/perfumes" replace />} />
          <Route path="/perfumes" element={<PerfumeListPage />} />
          <Route path="/perfumes/:perfumeId" element={<PerfumeDetailPage />} />
          <Route path="*" element={<div className="empty-state"><h1>Page not found</h1>
            <Link className="button" to="/perfumes">The collection</Link></div>} />
        </Routes>
      </main>
      <footer className="colophon">
        <div className="footer-ornament" aria-hidden="true">❧</div>
        <p>{title}</p><span>A personal collection, still being written.</span>
      </footer>
    </div>
  </>;
}
