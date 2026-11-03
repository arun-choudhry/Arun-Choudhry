import { ArrowLeft, ArrowUpRight, CircleCheck } from 'lucide-react';
import { AuthControls } from './AuthControls.jsx';
import './demo.css';
import './themes.css';

export function DemoFrame({ title, kicker, subtitle, theme = 'mint', children, action, projectKey }) {
  return (
    <div className="demo-shell" data-theme={theme}>
      <header className="demo-topbar">
        <a className="demo-brand" href="/" aria-label="Back to Arun Choudhry portfolio"><span className="demo-brand-icon">&lt;/&gt;</span><span>ARUN<span className="demo-brand-dot">.</span>DEV</span></a>
        <div className="demo-topbar-right">{projectKey && <AuthControls project={projectKey} />}<span className="demo-live-status"><i /> LIVE PROJECT DEMO</span><a className="demo-back-link" href="/"><ArrowLeft size={15} /> Portfolio</a></div>
      </header>
      <main className="demo-main">
        <div className="demo-heading">
          <div><span className="demo-kicker">{kicker}</span><h1>{title}<span>.</span></h1><p>{subtitle}</p></div>
          <div className="demo-heading-actions">{action ?? <span className="demo-built"><CircleCheck size={15} /> INTERACTIVE PROTOTYPE</span>}</div>
        </div>
        {children}
      </main>
      <footer className="demo-footer"><span>BUILT WITH REACT + SPRING BOOT</span><a href="/">Back to portfolio <ArrowUpRight size={13} /></a></footer>
    </div>
  );
}

export function Panel({ className = '', children, ...props }) {
  return <section className={`demo-panel ${className}`} {...props}>{children}</section>;
}

export function Metric({ label, value, change, icon: Icon }) {
  return <div className="demo-metric"><span className="demo-metric-icon">{Icon && <Icon size={16} />}</span><small>{label}</small><strong>{value}</strong>{change && <em>{change}</em>}</div>;
}
