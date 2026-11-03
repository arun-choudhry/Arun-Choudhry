import { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowUpRight, Clock3, ExternalLink, GitBranch, GitCommitHorizontal, GitPullRequest, Plus, RefreshCw, Search, Star, Trash2, TriangleAlert } from 'lucide-react';
import { DemoFrame, Metric, Panel } from '../../shared/DemoFrame.jsx';
import { apiRequest, authToken } from '../../shared/api.js';
import './style.css';
import './theme.css';

const languageColors = { Java: '#f2a17e', JavaScript: '#f1d16e', TypeScript: '#7da9ff', Python: '#7bbcff', CSS: '#c49bff', HTML: '#f08d6b' };
const ago = (instant) => {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(instant).getTime()) / 60000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} hr ago`;
  return `${Math.floor(minutes / 1440)} days ago`;
};

async function githubDetails(url) {
  const parsed = new URL(url);
  const segments = parsed.pathname.split('/').filter(Boolean);
  if (parsed.hostname !== 'github.com' || segments.length < 2) throw new Error('Enter a public GitHub repository URL.');
  const [owner, repository] = segments;
  const headers = { Accept: 'application/vnd.github+json' };
  const [repoResponse, issueResponse] = await Promise.all([
    fetch(`https://api.github.com/repos/${owner}/${repository}`, { headers }),
    fetch(`https://api.github.com/repos/${owner}/${repository}/issues?state=open&per_page=100`, { headers }),
  ]);
  if (!repoResponse.ok) throw new Error(repoResponse.status === 404 ? 'That public GitHub repository was not found.' : 'GitHub could not return that repository right now.');
  const repo = await repoResponse.json();
  const openItems = issueResponse.ok ? await issueResponse.json() : [];
  return {
    name: repo.full_name,
    url: repo.html_url,
    language: repo.language || 'Unknown',
    description: repo.description || '',
    branch: repo.default_branch || 'main',
    stars: repo.stargazers_count || 0,
    issues: openItems.filter((item) => !item.pull_request).length,
    prs: openItems.filter((item) => item.pull_request).length,
  };
}

export default function DevPulse() {
  const [dashboard, setDashboard] = useState(null);
  const [signedIn, setSignedIn] = useState(() => !!authToken('devpulse'));
  const [repoFilter, setRepoFilter] = useState('All repositories');
  const [filter, setFilter] = useState('All activity');
  const [search, setSearch] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const repos = dashboard?.repos || [];
  const activity = (dashboard?.activity || []).map((event) => ({ ...event, repo: event.repository, detail: event.kind === 'track' ? 'Repository added to your workspace' : 'Repository preference updated', time: ago(event.createdAt) }));
  const filtered = useMemo(() => activity.filter((item) => (repoFilter === 'All repositories' || item.repo === repoFilter) && (filter === 'All activity' || (filter === 'Repository changes' ? item.kind === 'track' : item.kind === 'Star changes' ? ['star', 'unstar'].includes(item.kind) : false)) && `${item.title} ${item.repo}`.toLowerCase().includes(search.toLowerCase())), [activity, repoFilter, filter, search]);
  const weekly = Array.from({ length: 13 }, () => 0);
  activity.forEach((event) => { const days = Math.floor((Date.now() - new Date(event.createdAt).getTime()) / 86400000); if (days >= 0 && days < 91) weekly[12 - Math.floor(days / 7)] += 1; });
  const highestWeek = Math.max(1, ...weekly);
  const heat = Array.from({ length: 91 }, (_, index) => {
    const date = new Date(); date.setHours(0, 0, 0, 0); date.setDate(date.getDate() - (90 - index));
    const count = activity.filter((event) => new Date(event.createdAt).toDateString() === date.toDateString()).length;
    return Math.min(4, count);
  });

  useEffect(() => {
    const load = () => {
      const authenticated = !!authToken('devpulse'); setSignedIn(authenticated);
      if (!authenticated) { setDashboard(null); return; }
      apiRequest('devpulse', '/dashboard').then((data) => { setDashboard(data); setError(''); }).catch((reason) => setError(reason.message));
    };
    load(); window.addEventListener('demo-auth:changed', load);
    return () => window.removeEventListener('demo-auth:changed', load);
  }, []);

  const refresh = async () => {
    if (!authToken('devpulse')) { window.dispatchEvent(new CustomEvent('demo-auth:open', { detail: { project: 'devpulse' } })); return; }
    setBusy(true);
    try {
      const failures = [];
      for (const repo of repos) {
        try {
          const latest = await githubDetails(repo.url);
          await apiRequest('devpulse', `/repositories/${repo.id}/refresh`, { method: 'PATCH', body: JSON.stringify(latest) });
        } catch (reason) { failures.push(`${repo.name}: ${reason.message}`); }
      }
      setDashboard(await apiRequest('devpulse', '/dashboard'));
      setError(failures.length ? failures.join(' · ') : '');
    }
    catch (reason) { setError(reason.message); }
    finally { setBusy(false); }
  };

  const trackRepository = async (event) => {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      const details = await githubDetails(repoUrl);
      await apiRequest('devpulse', '/repositories', { method: 'POST', body: JSON.stringify(details) });
      setRepoUrl(''); setAdding(false); setDashboard(await apiRequest('devpulse', '/dashboard'));
    } catch (reason) { setError(reason.message); }
    finally { setBusy(false); }
  };

  const toggleStar = async (repo) => {
    try {
      await apiRequest('devpulse', `/repositories/${repo.id}/star`, { method: 'PATCH', body: JSON.stringify({ starred: !repo.starred }) });
      setDashboard(await apiRequest('devpulse', '/dashboard'));
    } catch (reason) { setError(reason.message); }
  };

  const untrack = async (repo) => {
    try { await apiRequest('devpulse', `/repositories/${repo.id}`, { method: 'DELETE' }); setDashboard(await apiRequest('devpulse', '/dashboard')); }
    catch (reason) { setError(reason.message); }
  };

  return <DemoFrame projectKey="devpulse" theme="terminal" kicker="05 / CODE, AT A GLANCE" title="DevPulse" subtitle="Track public GitHub repositories, inspect live repository health, and save your tracked workspace to your account." action={<button className="demo-button" onClick={refresh} disabled={busy}><RefreshCw size={14} /> {busy ? 'Syncing…' : 'Sync workspace'}</button>}>
    {!signedIn && <div className="pulse-login-note"><GitBranch size={17} /><span><b>Sign in to create your private developer dashboard.</b><small>Repository links and saved stars belong to your account.</small></span></div>}
    {error && <div className="pulse-api-error" role="alert">{error}</div>}
    <div className="pulse-toolbar"><label className="demo-search"><Search size={14} /><input aria-label="Search activity" placeholder="Search repositories and activity" value={search} onChange={(event) => setSearch(event.target.value)} /></label><select aria-label="Choose repository" value={repoFilter} onChange={(event) => setRepoFilter(event.target.value)}><option>All repositories</option>{repos.map((item) => <option key={item.id}>{item.name}</option>)}</select><span className="pulse-synced"><i /> {dashboard ? `${repos.length} REPOSITORIES SAVED` : 'ACCOUNT DATA'}</span></div>
    <div className="pulse-metrics"><Metric label="Tracked repositories" value={dashboard?.repositories ?? 0} change="In your workspace" icon={GitBranch} /><Metric label="Starred repos" value={dashboard?.starred ?? 0} change="Saved preferences" icon={Star} /><Metric label="Workspace events" value={dashboard?.contributions ?? 0} change="Repository and star changes" icon={GitCommitHorizontal} /><Metric label="Languages" value={new Set(repos.map((item) => item.language).filter((item) => item !== 'Unknown')).size} change="Across tracked repos" icon={Activity} /></div>
    <div className="pulse-grid"><Panel className="pulse-contributions"><div className="pulse-panel-head"><div><h2 className="demo-section-title">Workspace activity</h2><p className="demo-section-subtitle">Your saved repository actions over the last 13 weeks.</p></div></div><div className="pulse-total"><strong>{dashboard?.contributions ?? 0}</strong><span>saved events</span><em>from your account</em></div><div className="pulse-chart"><div className="pulse-y-labels"><span>{highestWeek}</span><span>{Math.ceil(highestWeek * .66)}</span><span>{Math.ceil(highestWeek * .33)}</span><span>0</span></div><div className="pulse-bars">{weekly.map((count, index) => <i key={index} title={`${count} saved events`} style={{ height: `${count ? Math.max(8, count / highestWeek * 100) : 3}%` }} />)}</div></div><div className="pulse-chart-labels"><span>13 weeks ago</span><span>Last 90 days</span><span>Today</span></div><div className="pulse-heat-head"><span>LESS</span><div>{[0,1,2,3,4].map((level) => <i className={`heat-${level}`} key={level} />)}</div><span>MORE</span></div><div className="pulse-heatmap">{heat.map((level, index) => <i key={index} className={`heat-${level}`} title={`${level} saved events`} />)}</div></Panel>
      <Panel className="pulse-repos"><div className="pulse-panel-head"><div><h2 className="demo-section-title">Tracked repositories</h2><p className="demo-section-subtitle">Metadata fetched from GitHub and saved in PostgreSQL.</p></div><button className="demo-icon-button" aria-label="Add repository" onClick={() => { if (!authToken('devpulse')) { window.dispatchEvent(new CustomEvent('demo-auth:open', { detail: { project: 'devpulse' } })); return; } setAdding((value) => !value); }}><Plus size={15} /></button></div>
        {adding && <form className="pulse-add-repo" onSubmit={trackRepository}><input aria-label="GitHub repository URL" type="url" placeholder="https://github.com/owner/repository" value={repoUrl} onChange={(event) => setRepoUrl(event.target.value)} required /><button className="demo-button demo-button-primary" disabled={busy}><Plus size={13} /> Track</button></form>}
        {repos.map((item) => <article className="pulse-repo" key={item.id}><div className="pulse-repo-top"><span className="pulse-repo-icon"><GitBranch size={14} /></span><div><b>{item.name}</b><small><i style={{ background: languageColors[item.language] || '#75f2b8' }} /> {item.language} <span>·</span> {item.branch}</small></div><button className={`pulse-star${item.starred ? ' starred' : ''}`} aria-label={`${item.starred ? 'Unstar' : 'Star'} ${item.name}`} onClick={() => toggleStar(item)}><Star size={13} fill={item.starred ? 'currentColor' : 'none'} /> {item.stars}</button><button className="pulse-untrack" aria-label={`Remove ${item.name}`} onClick={() => untrack(item)}><Trash2 size={13} /></button></div><div className="pulse-repo-stats"><span><TriangleAlert size={12} /> {item.issues} issues</span><span><GitPullRequest size={12} /> {item.prs} PRs</span><a href={item.url} target="_blank" rel="noreferrer"><ExternalLink size={11} /> GitHub</a></div></article>)}
        {repos.length === 0 && <div className="pulse-empty"><GitBranch size={20} /><b>{signedIn ? 'No repositories tracked yet' : 'Your dashboard is private'}</b><span>{signedIn ? 'Add a public GitHub URL to fetch its current details.' : 'Sign in to connect your first public repository.'}</span></div>}
      </Panel></div>
    <Panel className="pulse-activity"><div className="pulse-panel-head"><div><h2 className="demo-section-title">Recent workspace activity</h2><p className="demo-section-subtitle">Repository additions and personal star changes saved by the API.</p></div><div className="pulse-filter-row">{['All activity', 'Repository changes', 'Star changes'].map((item) => <button className={`demo-chip${filter === item ? ' active' : ''}`} key={item} onClick={() => setFilter(item)}>{item}</button>)}</div></div>{filtered.length ? filtered.map((item) => <div className="pulse-activity-row" key={item.id}><span className={`pulse-activity-icon activity-${item.kind}`}>{item.kind === 'track' ? <GitCommitHorizontal size={15} /> : item.kind === 'star' ? <Star size={14} /> : <GitPullRequest size={15} />}</span><div><b>{item.title}</b><small>{item.repo} <i>·</i> {item.detail}</small></div><span className="pulse-time"><Clock3 size={12} /> {item.time}</span><ArrowUpRight className="pulse-activity-arrow" size={14} /></div>) : <p className="pulse-empty">{signedIn ? 'Track a repository or star it to create saved activity.' : 'Sign in to load your activity.'}</p>}</Panel>
  </DemoFrame>;
}
