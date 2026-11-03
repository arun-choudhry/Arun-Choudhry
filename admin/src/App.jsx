import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Box, CalendarDays, Check, LayoutDashboard, LogOut, PackagePlus, RefreshCw, ShieldCheck, Users, X } from 'lucide-react';
import { apiRequest, authToken, clearAuth, saveAuth, storedUser } from '../../projects/shared/api.js';
import { AdminDashboard, AdminUsers } from './ManagementViews.jsx';
import './style.css';

const adminProjects = ['shopsphere', 'taskflow', 'medicare', 'learnloop', 'devpulse', 'greenbasket'];
const times = ['10:30 AM', '1:15 PM', '3:00 PM'];
const localToday = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const emptyProduct = { sku: '', name: '', category: 'Home', price: '', description: '', stock: '0' };

export default function AdminApp() {
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState('dashboard');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [products, setProducts] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [productForm, setProductForm] = useState(emptyProduct);
  const [appointmentForm, setAppointmentForm] = useState({ patientEmail: '', doctorId: '', date: '', time: times[0], mode: 'In person' });
  const [projectDashboards, setProjectDashboards] = useState([]);
  const [userRows, setUserRows] = useState([]);
  const [userProjectFilter, setUserProjectFilter] = useState('all');
  const [userSearch, setUserSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loadingUserData, setLoadingUserData] = useState(false);
  const [resetPassword, setResetPassword] = useState('');

  const handleApiError = useCallback((reason) => {
    if (reason?.code === 'AUTH_REQUIRED') {
      adminProjects.forEach(clearAuth);
      setAuthorized(false);
      setError(`The ${reason.project} admin session was rejected. Sign in again to refresh access across all six apps.`);
      return;
    }
    setError(reason?.message || 'Could not load the admin data. Please try again.');
  }, []);

  const loadData = useCallback(async () => {
    const [productRows, appointmentRows, doctorRows] = await Promise.all([
      apiRequest('shopsphere', '/admin/products'),
      apiRequest('medicare', '/admin/appointments'),
      apiRequest('medicare', '/doctors'),
    ]);
    setProducts(productRows);
    setAppointments(appointmentRows);
    setDoctors(doctorRows);
    setDrafts(Object.fromEntries(productRows.map((item) => [item.id, { ...item, price: String(item.price), stock: String(item.stock) }])));
  }, []);

  const loadManagementData = useCallback(async () => {
    const [dashboards, userLists] = await Promise.all([
      Promise.all(adminProjects.map((project) => apiRequest(project, '/admin/dashboard'))),
      Promise.all(adminProjects.map((project) => apiRequest(project, '/admin/users'))),
    ]);
    setProjectDashboards(dashboards);
    setUserRows(userLists.flatMap((rows, index) => rows.map((user) => ({ ...user, project: adminProjects[index] }))));
  }, []);

  useEffect(() => {
    let alive = true;
    async function verifySessions() {
      if (!adminProjects.every((project) => authToken(project))) { setChecking(false); return; }
      try {
        const users = await Promise.all(adminProjects.map((project) => apiRequest(project, '/auth/me')));
        if (users.every((user) => user.role === 'ADMIN')) {
          if (alive) { setAuthorized(true); setEmail(users[0].email); }
        } else adminProjects.forEach(clearAuth);
      } catch { adminProjects.forEach(clearAuth); }
      finally { if (alive) setChecking(false); }
    }
    verifySessions();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!authorized) return;
    setBusy(true); setError('');
    Promise.all([loadData(), loadManagementData()]).catch(handleApiError).finally(() => setBusy(false));
  }, [authorized, handleApiError, loadData, loadManagementData]);

  useEffect(() => {
    if (!selectedUser) { setUserData(null); return; }
    let current = true;
    setLoadingUserData(true); setUserData(null); setError('');
    apiRequest(selectedUser.project, `/admin/users/${selectedUser.id}/data`)
      .then((data) => { if (current) setUserData(data); })
      .catch((reason) => { if (current) handleApiError(reason); })
      .finally(() => { if (current) setLoadingUserData(false); });
    return () => { current = false; };
  }, [handleApiError, selectedUser]);

  async function signIn(event) {
    event.preventDefault(); setBusy(true); setError('');
    const payload = { email: email.trim(), password };
    try {
      const sessions = await Promise.all(adminProjects.map((project) => apiRequest(project, '/auth/login', { method: 'POST', auth: false, body: JSON.stringify(payload) })));
      if (sessions.some((session) => session.user.role !== 'ADMIN')) throw new Error('This account does not have administrator access.');
      sessions.forEach((session, index) => saveAuth(adminProjects[index], session));
      setPassword(''); setAuthorized(true);
    } catch (reason) { adminProjects.forEach(clearAuth); setError(reason.message); }
    finally { setBusy(false); }
  }

  async function addProduct(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    const payload = { ...productForm, price: Number(productForm.price), stock: Number(productForm.stock) };
    try {
      await apiRequest('shopsphere', '/admin/products', { method: 'POST', body: JSON.stringify(payload) });
      setProductForm(emptyProduct); await loadData(); setNotice('Product added to the live store catalog.');
    } catch (reason) { handleApiError(reason); }
    finally { setBusy(false); }
  }

  async function saveProduct(id) {
    const draft = drafts[id]; setBusy(true); setError(''); setNotice('');
    try {
      await apiRequest('shopsphere', `/admin/products/${id}`, { method: 'PATCH', body: JSON.stringify({
        sku: draft.sku, name: draft.name, category: draft.category, price: Number(draft.price), description: draft.description, stock: Number(draft.stock),
      }) });
      await loadData(); setNotice('Product changes saved.');
    } catch (reason) { handleApiError(reason); }
    finally { setBusy(false); }
  }

  async function addAppointment(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    const payload = { ...appointmentForm, doctorId: Number(appointmentForm.doctorId) };
    try {
      await apiRequest('medicare', '/admin/appointments', { method: 'POST', body: JSON.stringify(payload) });
      setAppointmentForm((current) => ({ ...current, patientEmail: '', date: '' })); await loadData(); setNotice('Appointment added to MediCare.');
    } catch (reason) { handleApiError(reason); }
    finally { setBusy(false); }
  }

  async function cancelAppointment(id) {
    setBusy(true); setError(''); setNotice('');
    try {
      await apiRequest('medicare', `/admin/appointments/${id}/cancel`, { method: 'PATCH' });
      await loadData(); setNotice(`Appointment #${id} cancelled.`);
    } catch (reason) { handleApiError(reason); }
    finally { setBusy(false); }
  }

  async function resetUserPassword(event) {
    event.preventDefault();
    if (!selectedUser) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const result = await apiRequest(selectedUser.project, `/admin/users/${selectedUser.id}/password`, {
        method: 'PATCH', body: JSON.stringify({ newPassword: resetPassword }),
      });
      setResetPassword(''); setNotice(result.message);
    } catch (reason) { handleApiError(reason); }
    finally { setBusy(false); }
  }

  function signOut() { adminProjects.forEach(clearAuth); setAuthorized(false); setProducts([]); setAppointments([]); setProjectDashboards([]); setUserRows([]); setSelectedUser(null); }

  if (checking) return <main className="admin-screen"><div className="admin-status">Checking administrator session…</div></main>;
  if (!authorized) return <main className="admin-screen admin-login-screen">
    <a className="admin-back" href="/"><ArrowLeft size={15} /> Portfolio</a>
    <form className="admin-login-card" onSubmit={signIn}>
      <span className="admin-mark"><ShieldCheck size={20} /></span><small>ARUN CHOUDHRY · CONTROL ROOM</small>
      <h1>Admin sign in</h1><p>Sign in with the provisioned administrator account to manage users and data across all six project apps.</p>
      <label>Email<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
      <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
      {error && <div className="admin-message is-error" role="alert">{error}</div>}
      <button className="admin-primary" disabled={busy}>{busy ? 'Checking access…' : 'Sign in to admin'}</button>
    </form>
  </main>;

  return <main className="admin-screen">
    <header className="admin-header"><a className="admin-logo" href="/"><span>&lt;/&gt;</span> ARUN.DEV <i>ADMIN</i></a><div><span className="admin-account"><ShieldCheck size={14} /> {storedUser('shopsphere')?.email || email}</span><button className="admin-quiet" onClick={signOut}><LogOut size={14} /> Sign out</button></div></header>
    <section className="admin-content">
      <div className="admin-heading"><div><small>ROLE-RESTRICTED CONSOLE</small><h1>Manage the live demos.</h1><p>Review user activity across six project apps, update the ShopSphere catalog, and manage MediCare appointments.</p></div><button className="admin-quiet" onClick={() => { setBusy(true); Promise.all([loadData(), loadManagementData()]).catch(handleApiError).finally(() => setBusy(false)); }} disabled={busy}><RefreshCw size={14} /> Refresh data</button></div>
      <nav className="admin-tabs"><button className={tab === 'dashboard' ? 'active' : ''} onClick={() => setTab('dashboard')}><LayoutDashboard size={15} /> Dashboard</button><button className={tab === 'users' ? 'active' : ''} onClick={() => setTab('users')}><Users size={15} /> Users <span>{userRows.length}</span></button><button className={tab === 'products' ? 'active' : ''} onClick={() => setTab('products')}><Box size={15} /> ShopSphere products <span>{products.length}</span></button><button className={tab === 'appointments' ? 'active' : ''} onClick={() => setTab('appointments')}><CalendarDays size={15} /> MediCare appointments <span>{appointments.length}</span></button></nav>
      {error && <div className="admin-message is-error" role="alert">{error}</div>}{notice && <div className="admin-message is-success" role="status"><Check size={14} /> {notice}</div>}
      {tab === 'dashboard' ? <AdminDashboard dashboards={projectDashboards} busy={busy} /> : tab === 'users' ? <AdminUsers
        users={userRows} projectFilter={userProjectFilter} setProjectFilter={setUserProjectFilter}
        query={userSearch} setQuery={setUserSearch} selectedUser={selectedUser} onSelectUser={setSelectedUser}
        userData={userData} loadingUserData={loadingUserData} resetPassword={resetPassword}
        setResetPassword={setResetPassword} onResetPassword={resetUserPassword} busy={busy}
      /> : tab === 'products' ? <>
        <section className="admin-panel"><div className="admin-panel-title"><div><small>SHOPSPHERE · CATALOG</small><h2>Add a product</h2></div><PackagePlus size={19} /></div>
          <form className="admin-form-grid" onSubmit={addProduct}>
            <label>SKU<input value={productForm.sku} onChange={(event) => setProductForm({ ...productForm, sku: event.target.value })} required maxLength={40} placeholder="SPH-007" /></label>
            <label>Product name<input value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} required maxLength={120} /></label>
            <label>Category<input value={productForm.category} onChange={(event) => setProductForm({ ...productForm, category: event.target.value })} required maxLength={48} placeholder="Home" /></label>
            <label>Price ($)<input type="number" min="0.01" step="0.01" value={productForm.price} onChange={(event) => setProductForm({ ...productForm, price: event.target.value })} required /></label>
            <label>Stock<input type="number" min="0" step="1" value={productForm.stock} onChange={(event) => setProductForm({ ...productForm, stock: event.target.value })} required /></label>
            <label className="admin-wide">Description<input value={productForm.description} onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} required maxLength={240} /></label>
            <button className="admin-primary admin-wide" disabled={busy}>Add to live catalog</button>
          </form>
        </section>
        <section className="admin-panel"><div className="admin-panel-title"><div><small>LIVE CATALOG</small><h2>Products and prices</h2></div><span>{products.length} items</span></div>
          {busy && products.length === 0 ? <p className="admin-empty">Loading products…</p> : products.length === 0 ? <p className="admin-empty">No products found.</p> : <div className="admin-product-list">{products.map((product) => <form className="admin-product-row" key={product.id} onSubmit={(event) => { event.preventDefault(); saveProduct(product.id); }}>
            <div className="admin-product-id"><b>{product.name}</b><small>{product.sku} · {product.category}</small></div>
            <label>Price<input aria-label={`Price for ${product.name}`} type="number" min="0.01" step="0.01" value={drafts[product.id]?.price ?? product.price} onChange={(event) => setDrafts({ ...drafts, [product.id]: { ...drafts[product.id], price: event.target.value } })} /></label>
            <label>Stock<input aria-label={`Stock for ${product.name}`} type="number" min="0" value={drafts[product.id]?.stock ?? product.stock} onChange={(event) => setDrafts({ ...drafts, [product.id]: { ...drafts[product.id], stock: event.target.value } })} /></label>
            <button className="admin-save" disabled={busy}>Save</button>
          </form>)}</div>}
        </section>
      </> : <>
        <section className="admin-panel"><div className="admin-panel-title"><div><small>MEDICARE · SCHEDULING</small><h2>Add an appointment</h2></div><CalendarDays size={19} /></div>
          <form className="admin-form-grid" onSubmit={addAppointment}>
            <label className="admin-wide">Patient email<input type="email" value={appointmentForm.patientEmail} onChange={(event) => setAppointmentForm({ ...appointmentForm, patientEmail: event.target.value })} required placeholder="Patient's verified MediCare account" /><small>Patients must have a verified MediCare account.</small></label>
            <label>Specialist<select value={appointmentForm.doctorId} onChange={(event) => setAppointmentForm({ ...appointmentForm, doctorId: event.target.value })} required><option value="">Choose a doctor</option>{doctors.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.name} · {doctor.specialty}</option>)}</select></label>
            <label>Date<input type="date" min={localToday()} value={appointmentForm.date} onChange={(event) => setAppointmentForm({ ...appointmentForm, date: event.target.value })} required /></label>
            <label>Time<select value={appointmentForm.time} onChange={(event) => setAppointmentForm({ ...appointmentForm, time: event.target.value })}>{times.map((time) => <option key={time}>{time}</option>)}</select></label>
            <label>Visit type<select value={appointmentForm.mode} onChange={(event) => setAppointmentForm({ ...appointmentForm, mode: event.target.value })}><option>In person</option><option>Video visit</option></select></label>
            <button className="admin-primary admin-wide" disabled={busy}>Add appointment</button>
          </form>
        </section>
        <section className="admin-panel"><div className="admin-panel-title"><div><small>ALL PATIENTS</small><h2>Appointment requests</h2></div><span>{appointments.length} total</span></div>
          {appointments.length === 0 ? <p className="admin-empty">No appointments yet.</p> : <div className="admin-appointment-list">{appointments.map((appointment) => <article className="admin-appointment-row" key={appointment.id}><div><b>{appointment.patient}</b><small>#{appointment.id} · Dr. {appointment.doctor} · {appointment.specialty}</small></div><div><b>{appointment.date} · {appointment.time}</b><small>{appointment.mode} · {appointment.status}</small></div>{appointment.status === 'REQUESTED' ? <button className="admin-save is-cancel" onClick={() => cancelAppointment(appointment.id)} disabled={busy}><X size={13} /> Cancel</button> : <span className="admin-status">{appointment.status}</span>}</article>)}</div>}
        </section>
      </>}
    </section>
  </main>;
}
