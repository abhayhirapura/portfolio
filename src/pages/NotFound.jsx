import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Compass, Terminal } from 'lucide-react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export default function NotFound() {
  const location = useLocation();
  useDocumentMeta('Page not found — APSR Studio', 'The requested page could not be found.');

  return (
    <div className="relative flex min-h-[80vh] items-center overflow-hidden px-5 pt-24 sm:px-8">
      <div className="pointer-events-none absolute inset-0 grid-paper opacity-40" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 lamp-wash" />
      <div className="shell relative">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">404 · room not found</p>
        <h1 className="display mt-4 max-w-2xl text-5xl leading-[0.98] text-ink sm:text-7xl">
          This door doesn’t open into the studio.
        </h1>
        <p className="prose-muted mt-4 max-w-xl">
          The path <code className="rounded bg-panel2 px-1.5 py-0.5 font-mono text-[12px] text-ink">{location.pathname}</code> does
          not exist. The workroom is still open.
        </p>
        <div className="mt-7 flex flex-wrap gap-2">
          <Link to="/" className="btn-accent text-xs"><ArrowLeft className="h-3.5 w-3.5" /> Return home</Link>
          <Link to="/#projects" className="btn-ghost text-xs"><Compass className="h-3.5 w-3.5" /> Browse projects</Link>
          <Link to="/recruiter" className="btn-quiet text-xs"><Terminal className="h-3.5 w-3.5" /> Recruiter mode</Link>
        </div>
      </div>
    </div>
  );
}
