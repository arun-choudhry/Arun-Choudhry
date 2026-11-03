import { KeyRound, Search, ShieldCheck, Users as UsersIcon } from 'lucide-react';

const projects = {
  shopsphere: 'ShopSphere',
  taskflow: 'TaskFlow',
  medicare: 'MediCare',
  learnloop: 'LearnLoop',
  devpulse: 'DevPulse',
  greenbasket: 'GreenBasket',
};

const number = (value) => new Intl.NumberFormat().format(value || 0);
const label = (value) => value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
const showValue = (value) => value == null || value === '' ? '—' : String(value);

export function AdminDashboard({ dashboards, busy }) {
  const totals = dashboards.reduce((sum, item) => ({
    users: sum.users + item.totalUsers,
    verified: sum.verified + item.verifiedUsers,
    pending: sum.pending + item.pendingVerification,
    records: sum.records + item.activityRecords,
  }), { users: 0, verified: 0, pending: 0, records: 0 });

  return <>
    <div className="admin-stat-grid">
      <article className="admin-stat-card"><span>Accounts across apps</span><strong>{number(totals.users)}</strong><small>Each project keeps its own accounts</small></article>
      <article className="admin-stat-card"><span>Verified accounts</span><strong>{number(totals.verified)}</strong><small>Can sign in to their project</small></article>
      <article className="admin-stat-card"><span>Pending verification</span><strong>{number(totals.pending)}</strong><small>Waiting for the email link</small></article>
      <article className="admin-stat-card"><span>Saved activity records</span><strong>{number(totals.records)}</strong><small>Orders, tasks, progress, and repositories</small></article>
    </div>
    <section className="admin-panel">
      <div className="admin-panel-title"><div><small>PROJECT HEALTH</small><h2>Accounts and saved data</h2></div><UsersIcon size={19} /></div>
      {busy && dashboards.length === 0 ? <p className="admin-empty">Loading project summaries…</p> : <div className="admin-project-table">
        <div className="admin-project-head"><span>Project</span><span>Accounts</span><span>Verified</span><span>Pending</span><span>Data records</span></div>
        {dashboards.map((item) => <div className="admin-project-row" key={item.project}>
          <b>{projects[item.project] || item.project}</b><span>{number(item.totalUsers)}</span><span>{number(item.verifiedUsers)}</span><span>{number(item.pendingVerification)}</span><span>{number(item.activityRecords)}</span>
        </div>)}
        {dashboards.length === 0 && <p className="admin-empty">No project summaries are available.</p>}
      </div>}
    </section>
    <p className="admin-privacy-note"><ShieldCheck size={14} /> Account passwords are BCrypt-hashed and are never readable from the admin panel.</p>
  </>;
}

export function AdminUsers({
  users, projectFilter, setProjectFilter, query, setQuery, selectedUser, onSelectUser,
  userData, loadingUserData, resetPassword, setResetPassword, onResetPassword, busy,
}) {
  const filtered = users.filter((user) => {
    const matchesProject = projectFilter === 'all' || user.project === projectFilter;
    const haystack = `${user.id} ${user.displayName} ${user.email} ${user.project}`.toLowerCase();
    return matchesProject && haystack.includes(query.toLowerCase());
  });

  return <>
    <section className="admin-panel">
      <div className="admin-panel-title"><div><small>ALL PROJECT DATABASES</small><h2>User accounts</h2></div><span>{number(filtered.length)} shown · {number(users.length)} total</span></div>
      <div className="admin-user-filters">
        <label className="admin-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, email, or ID" aria-label="Search user accounts" /></label>
        <select value={projectFilter} onChange={(event) => setProjectFilter(event.target.value)} aria-label="Filter users by project">
          <option value="all">All projects</option>
          {Object.entries(projects).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </select>
      </div>
      <div className="admin-user-table">
        <div className="admin-user-head"><span>User</span><span>Project</span><span>Role</span><span>Email status</span><span>Created</span></div>
        {filtered.map((user) => <button type="button" className={`admin-user-row${selectedUser?.project === user.project && selectedUser?.id === user.id ? ' selected' : ''}`} key={`${user.project}-${user.id}`} onClick={() => onSelectUser(user)}>
          <span className="admin-user-identity"><b>{user.displayName}</b><small>ID {user.id} · {user.email}</small></span>
          <span>{projects[user.project] || user.project}</span><span className={`admin-role ${user.role === 'ADMIN' ? 'is-admin' : ''}`}>{user.role}</span>
          <span className={`admin-verify ${user.emailVerified ? 'is-verified' : ''}`}>{user.emailVerified ? 'Verified' : 'Pending'}</span>
          <span>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</span>
        </button>)}
        {filtered.length === 0 && <p className="admin-empty">No users match these filters.</p>}
      </div>
    </section>

    {selectedUser && <section className="admin-panel admin-user-detail">
      <div className="admin-panel-title"><div><small>{projects[selectedUser.project] || selectedUser.project} · USER ID {selectedUser.id}</small><h2>{selectedUser.displayName}</h2></div><span>{selectedUser.email}</span></div>
      {selectedUser.role !== 'ADMIN' && <form className="admin-reset-form" onSubmit={onResetPassword}>
        <div><b><KeyRound size={14} /> Reset user password</b><small>Passwords cannot be viewed. Choose a new password with at least 12 characters.</small></div>
        <input type="password" value={resetPassword} onChange={(event) => setResetPassword(event.target.value)} minLength={12} maxLength={72} autoComplete="new-password" placeholder="New password" required aria-label="New password" />
        <button className="admin-save" disabled={busy}>{busy ? 'Saving…' : 'Set password'}</button>
      </form>}
      {loadingUserData ? <p className="admin-empty">Loading this user’s project data…</p> : userData ? <div className="admin-user-sections">
        {userData.sections.map((section) => <section className="admin-user-data-section" key={section.title}>
          <header><h3>{section.title}</h3><span>{number(section.count)} records</span></header>
          {section.rows.length === 0 ? <p className="admin-empty">No {section.title.toLowerCase()} saved.</p> : <div className="admin-record-list">
            {section.rows.map((row, index) => <article className="admin-record" key={`${section.title}-${row.id ?? row.order_id ?? index}`}>
              {Object.entries(row).map(([key, value]) => <div key={key}><small>{label(key)}</small><b>{showValue(value)}</b></div>)}
            </article>)}
          </div>}
        </section>)}
      </div> : <p className="admin-empty">Select a user to load their data from this project.</p>}
    </section>}
  </>;
}
