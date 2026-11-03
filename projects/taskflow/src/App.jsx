import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CalendarDays, Check, Circle, Clock3, Plus, Search, Trash2, Users } from 'lucide-react';
import { DemoFrame, Metric, Panel } from '../../shared/DemoFrame.jsx';
import { apiRequest, authToken } from '../../shared/api.js';
import './style.css';
import './theme.css';

const columns = ['To do', 'In progress', 'Done'];
const nextStatus = { 'To do': 'In progress', 'In progress': 'Done', Done: 'To do' };

export default function TaskFlow() {
  const [tasks, setTasks] = useState([]);
  const [signedIn, setSignedIn] = useState(() => !!authToken('taskflow'));
  const [filter, setFilter] = useState('All tasks');
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newProject, setNewProject] = useState('Workspace');
  const [newPriority, setNewPriority] = useState('Medium');
  const [newDue, setNewDue] = useState('');
  const [toast, setToast] = useState('');
  const shown = useMemo(() => tasks.filter((task) => (filter === 'All tasks' || task.priority === filter) && task.title.toLowerCase().includes(query.toLowerCase())), [tasks, filter, query]);
  const notify = (message) => { setToast(message); window.setTimeout(() => setToast(''), 2300); };
  useEffect(() => {
    const load = () => {
      const authenticated = !!authToken('taskflow'); setSignedIn(authenticated);
      if (!authenticated) { setTasks([]); return; }
      apiRequest('taskflow', '/tasks').then((items) => setTasks(items.map((task) => ({ ...task, initials: 'ME' })))).catch((error) => notify(error.message));
    };
    load(); window.addEventListener('demo-auth:changed', load);
    return () => window.removeEventListener('demo-auth:changed', load);
  }, []);
  const move = async (task) => {
    try { const updated = await apiRequest('taskflow', `/tasks/${task.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: nextStatus[task.status] }) }); setTasks((current) => current.map((item) => item.id === task.id ? { ...updated, initials: item.initials } : item)); notify(`Moved “${task.title}”`); }
    catch (error) { notify(error.message); }
  };
  const addTask = async (event) => {
    event.preventDefault(); if (!newTitle.trim()) return;
    try { const created = await apiRequest('taskflow', '/tasks', { method: 'POST', body: JSON.stringify({ title: newTitle.trim(), project: newProject, priority: newPriority, due: newDue || 'No date' }) }); setTasks((current) => [{ ...created, initials: 'ME' }, ...current]); setNewTitle(''); setNewProject('Workspace'); setNewPriority('Medium'); setNewDue(''); setAdding(false); notify('Task saved to your workspace'); }
    catch (error) { notify(error.message); }
  };
  const deleteTask = async (task) => {
    try { await apiRequest('taskflow', `/tasks/${task.id}`, { method: 'DELETE' }); setTasks((current) => current.filter((item) => item.id !== task.id)); notify('Task deleted'); }
    catch (error) { notify(error.message); }
  };

  return <DemoFrame projectKey="taskflow" theme="violet" kicker="02 / PERSONAL WORKSPACE" title="TaskFlow" subtitle="Organize tasks, set priorities, and move work through a clear workflow. Your board is private to your account." action={<button className="demo-button demo-button-primary" onClick={() => { if (!authToken('taskflow')) { window.dispatchEvent(new CustomEvent('demo-auth:open', { detail: { project: 'taskflow' } })); return; } setAdding((value) => !value); }}><Plus size={15} /> New task</button>}>
    <div className="task-welcome"><div><span className="task-greeting">PERSONAL WORKSPACE <i /> LIVE DATABASE</span><h2>{signedIn ? 'Your work, in flow' : 'A board that moves with you'} <span>✳</span></h2><p>{signedIn ? 'Tasks, status changes, and priorities are saved to your account.' : 'Sign in to load your saved board, add tasks, and move work through each stage.'}</p></div><div className="task-team"><small><Users size={13} /> Private to your account</small></div></div>
    <div className="task-metrics"><Metric label="Open tasks" value={tasks.filter((task) => task.status !== 'Done').length} change="Saved to your account" icon={Circle} /><Metric label="Completed" value={tasks.filter((task) => task.status === 'Done').length} change="Tasks finished" icon={Check} /><Metric label="To do" value={tasks.filter((task) => task.status === 'To do').length} change="Next up" icon={CalendarDays} /><Metric label="Total tasks" value={tasks.length} change="Across your workspace" icon={Clock3} /></div>
    <Panel className="task-board-panel"><div className="demo-section-heading task-board-heading"><div><h2 className="demo-section-title">Project board</h2><p className="demo-section-subtitle">Move a task with its arrow; filter and search to find the next step.</p></div><label className="demo-search task-search"><Search size={14} /><input aria-label="Search tasks" placeholder="Find a task" value={query} onChange={(event) => setQuery(event.target.value)} /></label></div>
      <div className="task-filters">{['All tasks', 'High', 'Medium', 'Low'].map((item) => <button key={item} onClick={() => setFilter(item)} className={`demo-chip${filter === item ? ' active' : ''}`}>{item}</button>)}</div>
      {adding && <form className="task-add-form" onSubmit={addTask}><input autoFocus value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="What needs to get done?" aria-label="New task title" required maxLength={180} /><input value={newProject} onChange={(event) => setNewProject(event.target.value)} aria-label="Project name" placeholder="Project" maxLength={100} /><select aria-label="Priority" value={newPriority} onChange={(event) => setNewPriority(event.target.value)}><option>High</option><option>Medium</option><option>Low</option></select><input type="date" value={newDue} onChange={(event) => setNewDue(event.target.value)} aria-label="Due date" /><button className="demo-button demo-button-primary" type="submit">Save task</button><button className="demo-icon-button" type="button" aria-label="Cancel new task" onClick={() => setAdding(false)}>×</button></form>}
      <div className="task-board">{columns.map((column) => <div className="task-column" key={column}><div className="task-column-head"><div><i className={`task-stage-dot stage-${column.replace(' ', '-').toLowerCase()}`} /><h3>{column}</h3></div><span>{shown.filter((task) => task.status === column).length}</span></div><div className="task-list">{shown.filter((task) => task.status === column).map((task) => <article className="task-card" key={task.id}><div className="task-card-top"><span className={`task-priority priority-${task.priority.toLowerCase()}`}>{task.priority}</span><div className="task-card-tools"><button className="demo-icon-button task-move" aria-label={`Move ${task.title} to ${nextStatus[task.status]}`} onClick={() => move(task)}><ArrowRight size={14} /></button><button className="demo-icon-button task-delete" aria-label={`Delete ${task.title}`} onClick={() => deleteTask(task)}><Trash2 size={13} /></button></div></div><h4>{task.title}</h4><span className="task-project">◈ {task.project}</span><div className="task-card-bottom"><span><CalendarDays size={12} /> {task.due}</span><i>{task.initials}</i></div></article>)}{shown.filter((task) => task.status === column).length === 0 && <p className="task-empty-lane">{signedIn ? 'Nothing here yet.' : 'Sign in to view your tasks.'}</p>}</div></div>)}</div>
    </Panel>
    {toast && <div className="demo-toast" role="status"><Check size={16} />{toast}</div>}
  </DemoFrame>;
}
