import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CalendarDays, Check, Clock3, Search, ShieldCheck, Stethoscope, Video } from 'lucide-react';
import { DemoFrame, Metric, Panel } from '../../shared/DemoFrame.jsx';
import { apiRequest, authToken } from '../../shared/api.js';
import './style.css';
import './theme.css';

const doctors = [
  { id: 1, name: 'Olivia Chen', specialty: 'Cardiology', initials: 'OC', color: 'mint', rating: '4.98', next: 'Today, 10:30 AM', experience: '12 years experience' },
  { id: 2, name: 'Marcus Reed', specialty: 'Dermatology', initials: 'MR', color: 'blue', rating: '4.96', next: 'Today, 1:15 PM', experience: '9 years experience' },
  { id: 3, name: 'Amara Patel', specialty: 'Primary care', initials: 'AP', color: 'rose', rating: '4.99', next: 'Tomorrow, 9:00 AM', experience: '15 years experience' },
  { id: 4, name: 'Noah Williams', specialty: 'Cardiology', initials: 'NW', color: 'gold', rating: '4.93', next: 'Tomorrow, 11:45 AM', experience: '8 years experience' },
];
const specialties = ['All specialties', 'Cardiology', 'Dermatology', 'Primary care'];
const localToday = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export default function MediCare() {
  const [doctorData, setDoctorData] = useState([]);
  const [doctorError, setDoctorError] = useState('');
  const [appointmentError, setAppointmentError] = useState('');
  const [specialty, setSpecialty] = useState('All specialties');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [toast, setToast] = useState('');
  const shown = useMemo(() => doctorData.filter((doctor) => (specialty === 'All specialties' || doctor.specialty === specialty) && doctor.name.toLowerCase().includes(query.toLowerCase())), [doctorData, specialty, query]);
  const notify = (message) => { setToast(message); window.setTimeout(() => setToast(''), 2400); };
  const requestSignIn = () => window.dispatchEvent(new CustomEvent('demo-auth:open', { detail: { project: 'medicare' } }));
  const startBooking = (doctor) => {
    if (!authToken('medicare')) { requestSignIn(); return; }
    setSelected(doctor);
  };
  useEffect(() => {
    apiRequest('medicare', '/doctors').then((items) => { setDoctorData(items.map((doctor) => ({ ...doctors.find((visual) => visual.name === doctor.name), ...doctor, rating: Number(doctor.rating).toFixed(2), experience: `${doctor.experienceYears} years experience` }))); setDoctorError(''); }).catch((error) => setDoctorError(error.message));
    const loadAppointments = () => {
      if (!authToken('medicare')) { setAppointments([]); setAppointmentError(''); return; }
      apiRequest('medicare', '/appointments').then((items) => { setAppointments(items); setAppointmentError(''); }).catch((error) => setAppointmentError(error.message));
    };
    loadAppointments(); window.addEventListener('demo-auth:changed', loadAppointments);
    return () => window.removeEventListener('demo-auth:changed', loadAppointments);
  }, []);
  const book = async (event) => {
    event.preventDefault();
    if (!authToken('medicare')) { setSelected(null); requestSignIn(); return; }
    const form = new FormData(event.currentTarget);
    try {
      const appointment = await apiRequest('medicare', '/appointments', { method: 'POST', body: JSON.stringify({ doctorId: selected.id, date: form.get('date'), time: form.get('time'), mode: form.get('mode') }) });
      setAppointments((items) => [appointment, ...items]); setAppointmentError(''); setSelected(null); notify(`Appointment #${appointment.id} requested with Dr. ${appointment.doctor}`);
    } catch (error) { notify(error.message); }
  };
  const cancelAppointment = async (appointment) => {
    try {
      const updated = await apiRequest('medicare', `/appointments/${appointment.id}/cancel`, { method: 'PATCH' });
      setAppointments((items) => items.map((item) => item.id === updated.id ? updated : item)); setAppointmentError(''); notify('Appointment request cancelled');
    } catch (error) { notify(error.message); }
  };

  return <DemoFrame projectKey="medicare" theme="clinic" kicker="03 / CARE, MADE CLEAR" title="MediCare+" subtitle="Find a trusted specialist, compare upcoming availability, and request an appointment in a few simple steps." action={<span className="medicare-trust"><ShieldCheck size={14} /> PRIVATE & SECURE</span>}>
    <div className="med-welcome"><div className="med-welcome-copy"><span>YOUR HEALTH, IN GOOD HANDS</span><h2>A little care<br />goes a long way.</h2><p>Care that starts with being heard.</p></div><div className="med-orbit med-orbit-one"/><div className="med-orbit med-orbit-two"/><div className="med-spark">✳</div><div className="med-welcome-card"><span><Stethoscope size={15} /></span><div><small>CARE THAT FITS YOUR LIFE</small><b>Find your next<br />good conversation.</b></div><ArrowRight size={18} /></div></div>
    <div className="med-metrics"><Metric label="Available specialists" value={doctorData.length} change="Live directory" icon={ShieldCheck} /><Metric label="My appointments" value={appointments.filter((item) => item.status !== 'CANCELLED').length} change="Saved to your account" icon={Clock3} /><Metric label="Average rating" value={doctorData.length ? (doctorData.reduce((sum, item) => sum + Number(item.rating), 0) / doctorData.length).toFixed(2) : '—'} change="Directory ratings" icon={Check} /></div>
    <Panel className="med-directory"><div className="demo-section-heading"><div><h2 className="demo-section-title">Meet your care team</h2><p className="demo-section-subtitle">Choose a specialist and request a time that works.</p></div><label className="demo-search"><Search size={14} /><input aria-label="Search doctors" placeholder="Search by doctor" value={query} onChange={(event) => setQuery(event.target.value)} /></label></div><div className="med-filter-row">{specialties.map((item) => <button key={item} onClick={() => setSpecialty(item)} className={`demo-chip${specialty === item ? ' active' : ''}`}>{item}</button>)}</div>{doctorError && <p className="med-api-error" role="status">{doctorError}</p>}<div className="med-doctor-grid">{shown.map((doctor) => <article className="med-doctor" key={doctor.id}><div className={`med-doctor-portrait portrait-${doctor.color}`}><span>{doctor.initials}</span><i><ShieldCheck size={12} /></i></div><div className="med-doctor-info"><div className="med-doctor-name"><div><h3>Dr. {doctor.name}</h3><span>{doctor.specialty}</span></div><b>★ {doctor.rating}</b></div><p>{doctor.experience}</p><div className="med-next-slot"><CalendarDays size={13} /><span>Next opening <b>{doctor.nextOpening}</b></span></div><div className="med-doctor-actions"><span><Video size={12} /> In-person or video</span><button className="demo-button demo-button-primary" onClick={() => startBooking(doctor)}>Book <ArrowRight size={13} /></button></div></div></article>)}</div>{doctorData.length === 0 && !doctorError && <p className="med-api-error">Loading specialist directory…</p>}</Panel>
    <Panel className="med-appointment"><div className="med-appt-title"><div><span className="demo-kicker">YOUR NEXT VISIT</span><h2 className="demo-section-title">Upcoming appointments</h2></div><span className="demo-chip">{appointments.filter((item) => item.status !== 'CANCELLED').length} active</span></div>{appointmentError && <p className="med-api-error" role="status">{appointmentError}</p>}{appointments.length === 0 ? <div className="med-empty"><p>{authToken('medicare') ? 'No appointments yet. Choose a specialist to request a visit.' : 'Sign in to book and view your appointments.'}</p>{!authToken('medicare') && <button className="demo-button demo-button-primary" onClick={requestSignIn}>Sign in to continue</button>}</div> : <div className="med-appt-list">{appointments.map((appointment) => <div className="med-appt-row" key={appointment.id}><span className="med-appt-icon"><CalendarDays size={17} /></span><div><b>Dr. {appointment.doctor}</b><small>{appointment.specialty} · {appointment.mode} · {appointment.status}</small></div><div className="med-appt-actions"><strong>{appointment.date} · {appointment.time}</strong>{appointment.status === 'REQUESTED' && <button className="med-cancel-button" onClick={() => cancelAppointment(appointment)}>Cancel</button>}</div></div>)}</div>}</Panel>
    {selected && <div className="med-modal-scrim" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><form className="med-booking" onSubmit={book}><div className="med-booking-head"><div><span className="demo-kicker">REQUEST A VISIT</span><h2>Dr. {selected.name}</h2><p>{selected.specialty} · {selected.experience}</p></div><button className="demo-icon-button" type="button" aria-label="Close booking" onClick={() => setSelected(null)}>×</button></div><p className="med-account-note">This appointment will be linked to your signed-in account.</p><div className="med-booking-fields"><label>Preferred date<input type="date" name="date" min={localToday()} required /></label><label>Time<select name="time"><option>10:30 AM</option><option>1:15 PM</option><option>3:00 PM</option></select></label></div><label>Visit type<select name="mode"><option>In person</option><option>Video visit</option></select></label><button className="demo-button demo-button-primary med-submit" type="submit">Request appointment <ArrowRight size={15} /></button><small className="med-privacy"><ShieldCheck size={12} /> Your information stays private.</small></form></div>}
    {toast && <div className="demo-toast" role="status"><Check size={16} />{toast}</div>}
  </DemoFrame>;
}
