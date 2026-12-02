import { ArrowUpRight, Github, AlertCircle, RefreshCw } from 'lucide-react';
import { useGithubStats } from '../hooks/useGithubStats';
import { CodolioIcon, LeetCodeIcon, Reveal, SectionHeading } from '../components/ui/primitives';
import { useSiteContent } from '../context/SiteContentContext';

export default function CodingProfiles() {
  const { socials } = useSiteContent();
  const github = useGithubStats('abhayhirapura');
  const gh = socials.find((s) => s.icon === 'github');
  const lc = socials.find((s) => s.icon === 'leetcode');
  const codolio = socials.find((s) => s.icon === 'codolio');

  return (
    <section id="coding" className="relative px-5 py-20 sm:px-8 lg:py-28">
      <div className="shell">
        <SectionHeading
          eyebrow="06 — Coding profiles"
          title={<>Proof of practice, not a vanity dashboard.</>}
          lead="Where available, live data is fetched directly. Where a platform does not expose stable public data, the profile link is shown with an honest note instead of invented numbers."
        />

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          <Reveal>
            <div className="flex h-full flex-col rounded-2xl border border-line/10 bg-panel/60 p-6">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Github className="h-4 w-4" /> GitHub
                </span>
                {gh ? (
                  <a href={gh.href} target="_blank" rel="noopener noreferrer" className="icon-btn h-8 w-8" aria-label="Open GitHub profile">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </div>

              {github.status === 'loading' ? (
                <div className="mt-6 space-y-3" aria-live="polite" aria-busy="true">
                  <div className="h-8 w-20 animate-pulse rounded bg-panel2" />
                  <div className="h-3 w-full animate-pulse rounded bg-panel2" />
                  <div className="h-3 w-2/3 animate-pulse rounded bg-panel2" />
                </div>
              ) : github.status === 'ready' ? (
                <div className="mt-6">
                  <div className="flex items-end gap-2">
                    <span className="font-display text-4xl text-ink">{github.data.publicRepos}</span>
                    <span className="mb-1 text-xs text-muted">public repositories</span>
                  </div>
                  <p className="mt-2 text-xs text-muted">
                    {github.data.stars} total stars · {github.data.followers} followers
                  </p>
                  {github.data.topLanguages.length ? (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {github.data.topLanguages.map((lang) => (
                        <span key={lang} className="tag">{lang}</span>
                      ))}
                    </div>
                  ) : null}
                  <p className="mt-4 text-[11px] leading-5 text-faint">
                    Fetched live from the public GitHub API. Contribution graphs require authenticated GraphQL access, so none is displayed here.
                  </p>
                </div>
              ) : (
                <div className="mt-6 rounded-xl border border-dashed border-line/15 p-4">
                  <p className="flex items-center gap-2 text-xs font-medium text-muted">
                    <AlertCircle className="h-3.5 w-3.5 text-accent" /> Live data unavailable
                  </p>
                  <p className="mt-2 text-[11px] leading-5 text-faint">
                    The GitHub API could not be reached from this browser. The profile link still works.
                  </p>
                  <a href={gh?.href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-ink hover:text-accent">
                    Open GitHub <RefreshCw className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="flex h-full flex-col rounded-2xl border border-line/10 bg-panel/60 p-6">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <LeetCodeIcon className="h-4 w-4" /> LeetCode
                </span>
                {lc ? (
                  <a href={lc.href} target="_blank" rel="noopener noreferrer" className="icon-btn h-8 w-8" aria-label="Open LeetCode profile">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </div>
              <p className="mt-6 font-mono text-xs text-accent">{lc?.handle}</p>
              <p className="mt-3 text-sm font-medium text-ink">Problem practice profile</p>
              <p className="mt-2 text-[11px] leading-5 text-faint">
                LeetCode does not expose a stable public statistics API without authentication. No solved
                counts, streaks, rankings or badges are shown here to avoid inventing numbers.
              </p>
              <a href={lc?.href} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1 pt-4 text-[11px] font-medium text-ink hover:text-accent">
                View current stats on LeetCode <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="flex h-full flex-col rounded-2xl border border-line/10 bg-panel/60 p-6">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <CodolioIcon className="h-4 w-4" /> Codolio
                </span>
                {codolio ? (
                  <a href={codolio.href} target="_blank" rel="noopener noreferrer" className="icon-btn h-8 w-8" aria-label="Open Codolio profile">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </div>
              <p className="mt-6 font-mono text-xs text-accent">{codolio?.handle}</p>
              <p className="mt-3 text-sm font-medium text-ink">Coding profile aggregator</p>
              <p className="mt-2 text-[11px] leading-5 text-faint">
                Codolio aggregates activity across coding platforms. Its profile data is not exposed through
                a public API, so this portfolio links out instead of scraping or fabricating a dashboard.
              </p>
              <a href={codolio?.href} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1 pt-4 text-[11px] font-medium text-ink hover:text-accent">
                View Codolio profile <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
