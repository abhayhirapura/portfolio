import { useEffect, useState } from 'react';

const CACHE_KEY = 'apsr.github.stats.v1';
const TTL = 15 * 60 * 1000;

export function useGithubStats(username = 'abhayhirapura') {
  const [state, setState] = useState({ status: 'loading', data: null });

  useEffect(() => {
    let cancelled = false;
    try {
      const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
      if (cached && Date.now() - cached.at < TTL) {
        setState({ status: 'ready', data: cached.data });
        return undefined;
      }
    } catch {
      /* ignore cache issues */
    }

    Promise.all([
      fetch(`https://api.github.com/users/${username}`, { headers: { Accept: 'application/vnd.github+json' } }),
      fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
    ])
      .then(async ([userRes, repoRes]) => {
        if (!userRes.ok || !repoRes.ok) throw new Error('GitHub API unavailable');
        const user = await userRes.json();
        const repos = await repoRes.json();
        const data = {
          publicRepos: user.public_repos,
          followers: user.followers,
          stars: Array.isArray(repos) ? repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0) : null,
          topLanguages: Array.isArray(repos)
            ? [...new Set(repos.map((repo) => repo.language).filter(Boolean))].slice(0, 4)
            : [],
        };
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data }));
        } catch {
          /* ignore */
        }
        if (!cancelled) setState({ status: 'ready', data });
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'unavailable', data: null });
      });

    return () => {
      cancelled = true;
    };
  }, [username]);

  return state;
}
