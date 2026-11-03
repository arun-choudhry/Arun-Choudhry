import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Check, CheckCircle2, Clock3, Play, Sparkles, Trophy } from 'lucide-react';
import { DemoFrame, Metric, Panel } from '../../shared/DemoFrame.jsx';
import { apiRequest, authToken } from '../../shared/api.js';
import './style.css';
import './theme.css';

const courses = [
  { id: 'systems', title: 'Think in systems', category: 'PRODUCT DESIGN', color: 'violet', lessons: ['Start with the whole', 'Find the useful signal', 'Map the experience', 'Make the next move'], duration: '42 min', teacher: 'Mina Park', symbol: '◈' },
  { id: 'javascript', title: 'JavaScript, made clear', category: 'DEVELOPMENT', color: 'gold', lessons: ['Values and variables', 'Functions that compose', 'Async, without fear', 'Build a tiny API'], duration: '58 min', teacher: 'Arun Choudhry', symbol: '⌘' },
  { id: 'intention', title: 'Build with intention', category: 'CREATIVE PRACTICE', color: 'mint', lessons: ['Pick a smaller problem', 'Prototype in a day', 'Listen and refine'], duration: '35 min', teacher: 'Leo Alvarez', symbol: '✳' },
];

export default function LearnLoop() {
  const [catalog, setCatalog] = useState([]);
  const [courseId, setCourseId] = useState(courses[0].id);
  const [lessonIndex, setLessonIndex] = useState(0);
  const [completed, setCompleted] = useState({});
  const [courseError, setCourseError] = useState('');
  const [progressError, setProgressError] = useState('');
  const [toast, setToast] = useState('');
  const course = catalog.find((item) => item.id === courseId) || catalog[0] || courses[0];
  const done = completed[courseId] || [];
  const progress = Math.round((done.length / course.lessons.length) * 100);
  const totalDone = useMemo(() => Object.values(completed).reduce((sum, lessons) => sum + lessons.length, 0), [completed]);
  const notify = (message) => { setToast(message); window.setTimeout(() => setToast(''), 2200); };
  useEffect(() => {
    apiRequest('learnloop', '/courses').then((items) => {
      const merged = items.map((item) => ({ ...courses.find((visual) => visual.id === item.id), ...item }));
      setCatalog(merged); if (merged.length) setCourseId((current) => merged.some((item) => item.id === current) ? current : merged[0].id);
      setCourseError('');
    }).catch((error) => setCourseError(error.message));
    const loadProgress = () => {
      if (!authToken('learnloop')) { setCompleted({}); setProgressError(''); return; }
      apiRequest('learnloop', '/progress').then((items) => {
        const grouped = {};
        items.forEach((item) => { grouped[item.courseId] = [...(grouped[item.courseId] || []), item.lessonNumber - 1]; });
        setCompleted(grouped); setProgressError('');
      }).catch((error) => setProgressError(error.message));
    };
    loadProgress(); window.addEventListener('demo-auth:changed', loadProgress);
    return () => window.removeEventListener('demo-auth:changed', loadProgress);
  }, []);
  const markDone = async () => {
    const alreadyDone = done.includes(lessonIndex);
    try {
      if (alreadyDone) await apiRequest('learnloop', `/progress/${courseId}/${lessonIndex + 1}`, { method: 'DELETE' });
      else await apiRequest('learnloop', '/progress', { method: 'POST', body: JSON.stringify({ courseId, lessonNumber: lessonIndex + 1 }) });
      setCompleted((current) => ({ ...current, [courseId]: alreadyDone ? done.filter((item) => item !== lessonIndex) : [...done, lessonIndex] }));
      setProgressError('');
      notify(alreadyDone ? 'Progress updated' : 'Lesson completion saved');
    } catch (error) { notify(error.message); }
  };
  const selectCourse = (id) => { setCourseId(id); setLessonIndex(0); };

  return <DemoFrame projectKey="learnloop" theme="studio" kicker="04 / YOUR LEARNING SPACE" title="LearnLoop" subtitle="Short lessons, clear progress, and daily practice — a little momentum goes a long way." action={<span className="learn-streak"><span>✳</span> PROGRESS SAVED</span>}>
    {courseError && <div className="learn-api-error" role="status">{courseError}</div>}{progressError && <div className="learn-api-error" role="status">{progressError}</div>}
    <div className="learn-stats"><Metric label="Available courses" value={catalog.length} change="From the course catalog" icon={Sparkles} /><Metric label="Lessons completed" value={totalDone} change="Saved to your account" icon={Clock3} /><Metric label="Courses completed" value={catalog.filter((item) => (completed[item.id] || []).length >= item.lessons.length).length} change="All lessons finished" icon={Trophy} /></div>
    <div className="learn-layout"><Panel className="learn-sidebar"><div className="learn-side-head"><span className="demo-kicker">YOUR LIBRARY</span><h2 className="demo-section-title">My courses</h2><p className="demo-section-subtitle">Pick up where you left off.</p></div>{catalog.map((item) => { const itemProgress = Math.round(((completed[item.id] || []).length / item.lessons.length) * 100); return <button key={item.id} className={`learn-course-choice${courseId === item.id ? ' selected' : ''}`} onClick={() => selectCourse(item.id)}><span className={`learn-course-symbol symbol-${item.color}`}>{item.symbol}</span><span className="learn-choice-text"><b>{item.title}</b><small>{item.lessons.length} lessons · {item.duration}</small><i><em style={{ width: `${itemProgress}%` }} /></i></span>{itemProgress === 100 && <CheckCircle2 size={15} />}</button>; })}{catalog.length === 0 && !courseError && <p className="learn-api-error">Loading catalog…</p>}<div className="learn-sidebar-note"><BookOpen size={15} /><span>Small steps add up.<br /><b>You have got this.</b></span></div></Panel>
      <div className="learn-course-main"><section className={`learn-course-hero hero-${course.color}`}><span className="learn-course-category">{course.category} <i /> {course.duration}</span><span className="learn-hero-symbol">{course.symbol}</span><h2>{course.title}</h2><p>Build a practice that helps you keep learning, one useful idea at a time.</p><div className="learn-hero-bottom"><span>WITH {course.teacher.toUpperCase()}</span><span>{progress}% COMPLETE</span></div><div className="learn-progress"><i style={{ width: `${progress}%` }} /></div></section>
        <Panel className="learn-lessons"><div className="learn-lessons-head"><div><h2 className="demo-section-title">Course outline</h2><p className="demo-section-subtitle">Choose a lesson to continue.</p></div><span className="demo-chip">{done.length} / {course.lessons.length} done</span></div>{course.lessons.map((lesson, index) => <button key={lesson} className={`learn-lesson${lessonIndex === index ? ' current' : ''}`} onClick={() => setLessonIndex(index)}><span className={`learn-lesson-icon${done.includes(index) ? ' complete' : ''}`}>{done.includes(index) ? <Check size={14} /> : index === lessonIndex ? <Play size={12} fill="currentColor" /> : String(index + 1).padStart(2, '0')}</span><span><b>{lesson}</b><small>{index === 0 ? '8' : 10 + index * 2} min · video + notes</small></span><ArrowRight size={14} /></button>)}</Panel>
        <div className="learn-current"><span><Play size={13} fill="currentColor" /> NOW LEARNING · LESSON {lessonIndex + 1}</span><h3>{course.lessons[lessonIndex]}</h3><p>Every new skill starts with curiosity. In this lesson, explore one clear idea and try it in a small, practical exercise.</p><div className="learn-current-actions"><button className="demo-button" onClick={() => setLessonIndex((index) => (index + course.lessons.length - 1) % course.lessons.length)}>Previous lesson</button><button className="demo-button demo-button-primary" onClick={markDone}>{done.includes(lessonIndex) ? 'Completed' : 'Mark lesson complete'} <Check size={14} /></button></div></div>
      </div>
    </div>
    {toast && <div className="demo-toast" role="status"><Check size={16} />{toast}</div>}
  </DemoFrame>;
}
