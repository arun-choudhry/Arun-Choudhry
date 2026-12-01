import { useEffect, useRef, useState } from 'react';
import InteractiveDotCanvas from './InteractiveDotCanvas.tsx';
import {
  ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight,
  ArrowDown, Award, BadgeCheck, Check, Code2, Copy, ExternalLink, GitBranch, Layers3, Menu,
  Phone, Send, X,
} from 'lucide-react';

const profile = {
  name: 'Arun Choudhry',
  mobile: '9926530505',
  email: 'arun.choudhry.212@gmail.com',
  linkedin: 'https://www.linkedin.com/in/arun-choudhry-4b27a6313/',
};

const projects = [
  {
    id: 'shopsphere', number: '01', title: 'ShopSphere', type: 'Full Stack Storefront', year: '2025', visual: 'shop', hue: '194',
    description: 'A full-stack storefront with a PostgreSQL catalog, stock-aware checkout, account favorites, and saved order history. Spring Boot validates inventory and calculates order totals server-side.',
    stack: ['Java', 'Spring Boot', 'React', 'PostgreSQL', 'JWT'],
    highlights: ['Live inventory and product filters', 'Account favorites and persistent orders', 'Transactional checkout and stock restoration'],
    demo: '/projects/shopsphere/',
  },
  {
    id: 'taskflow', number: '02', title: 'TaskFlow', type: 'Project Management App', year: '2025', visual: 'tasks', hue: '267',
    description: 'A private Kanban workspace with JWT authentication, PostgreSQL-backed task CRUD, priority filters, and server-validated workflow transitions. Each account can only access its own board.',
    stack: ['Java', 'Spring Boot', 'React', 'PostgreSQL', 'JWT'],
    highlights: ['Account-scoped task create, move, and delete', 'Validated priority and workflow rules', 'Live metrics computed from saved tasks'],
    demo: '/projects/taskflow/',
  },
  {
    id: 'medicare', number: '03', title: 'MediCare+', type: 'Healthcare Platform', year: '2024', visual: 'care', hue: '155',
    description: 'A PostgreSQL-backed care directory with patient accounts, appointment requests, future-date validation, and conflict checks that prevent two patients requesting the same active slot.',
    stack: ['Java', 'Spring Boot', 'React', 'PostgreSQL', 'JWT'],
    highlights: ['Doctor and specialty search', 'Slot conflict checks and request cancellation', 'Patient-owned appointment history'],
    demo: '/projects/medicare/',
  },
  {
    id: 'learnloop', number: '04', title: 'LearnLoop', type: 'Learning Platform', year: '2024', visual: 'learn', hue: '39',
    description: 'A course platform with database-stored lessons and account-specific completion history. The API validates lesson membership and prevents duplicate progress records.',
    stack: ['Java', 'Spring Boot', 'React', 'PostgreSQL', 'JWT'],
    highlights: ['Course and lesson records stored in PostgreSQL', 'Persistent progress per learner', 'Validated, idempotent completion updates'],
    demo: '/projects/learnloop/',
  },
  {
    id: 'devpulse', number: '05', title: 'DevPulse', type: 'Developer Dashboard', year: '2024', visual: 'pulse', hue: '328',
    description: 'A GitHub-connected dashboard that fetches public repository details and open issue/PR counts, then saves tracked repositories, personal stars, and sync history to PostgreSQL.',
    stack: ['Java', 'Spring Boot', 'React', 'PostgreSQL', 'GitHub API'],
    highlights: ['Live public repository metadata', 'Account-owned tracked repos and stars', 'Persisted refresh and activity history'],
    demo: '/projects/devpulse/',
  },
  {
    id: 'greenbasket', number: '06', title: 'GreenBasket', type: 'Local Market App', year: '2023', visual: 'green', hue: '91',
    description: 'A local-produce marketplace with a PostgreSQL catalog, per-customer orders, stock-aware checkout, inventory locking, and cancellation that restores available quantities.',
    stack: ['Java', 'Spring Boot', 'React', 'PostgreSQL', 'JWT'],
    highlights: ['Searchable catalog with current stock', 'Transactional order placement', 'Account order history and inventory-restoring cancellation'],
    demo: '/projects/greenbasket/',
  },
];

const certificateSamples = [
  { number: '01', track: 'CORE JAVA', title: 'Java Programming Foundations', detail: 'Sample entry · add the issuing organization and credential link.' },
  { number: '02', track: 'FRONTEND DEVELOPMENT', title: 'React UI Development', detail: 'Sample entry · add the issuing organization and credential link.' },
  { number: '03', track: 'BACKEND & APIs', title: 'Spring Boot REST API Development', detail: 'Sample entry · add the issuing organization and credential link.' },
  { number: '04', track: 'DATABASES', title: 'SQL & PostgreSQL Fundamentals', detail: 'Sample entry · add the issuing organization and credential link.' },
];

const skillGroups = [
  { title: 'Languages', items: ['Java', 'JavaScript', 'SQL'] },
  { title: 'Frontend', items: ['HTML', 'CSS', 'React', 'Tailwind CSS', 'Bootstrap'] },
  { title: 'Backend & APIs', items: ['Spring Boot', 'Node.js', 'Express.js', 'REST APIs'] },
  { title: 'Tools & workflow', items: ['GitHub', 'Git', 'Postman', 'MySQL', 'PostgreSQL', 'MondoDB', 'Hibernate'] },
];

function GlassIcon({ children, className = '' }) {
  return <span className={`glass-icon ${className}`} aria-hidden="true">{children}</span>;
}

function ProjectVisual({ project }) {
  return (
    <div className={`project-visual visual-${project.visual}`} style={{ '--project-hue': project.hue }} aria-hidden="true">
      <div className="visual-noise" />
      <div className="visual-topline"><span className="visual-logo"><span /> {project.title.toLowerCase()}</span><span className="visual-window"><i /><i /><i /></span></div>
      {project.visual === 'shop' && <>
        <div className="shop-copy"><small>OBJECTS FOR EVERY DAY</small><strong>Make room<br />for better.</strong><span>Thoughtful things, chosen well.</span></div>
        <div className="shop-product shop-product--one"><b>01</b><i /></div><div className="shop-product shop-product--two"><b>02</b><i /></div><span className="visual-pill">EXPLORE THE EDIT <ArrowUpRight size={11} /></span>
      </>}
      {project.visual === 'tasks' && <>
        <div className="tasks-board"><div className="task-title"><small>MONDAY, OCT 21</small><strong>Good morning, team <span>✳</span></strong><em>Your focus is looking good.</em></div><div className="task-columns"><div><small>TO DO <b>03</b></small><i /><i /><i /></div><div><small>IN PROGRESS <b>02</b></small><i /><i /></div><div><small>DONE <b>04</b></small><i /><i /><i /></div></div></div>
        <div className="task-float">✦&nbsp; Nice work, Alex!</div>
      </>}
      {project.visual === 'care' && <>
        <div className="care-header"><small>YOUR HEALTH, IN GOOD HANDS</small><strong>A little care<br />goes a long way.</strong></div>
        <div className="care-card"><span className="care-avatar">✳</span><div><small>YOUR NEXT VISIT</small><b>Dr. Olivia Chen</b><em>Cardiology · 10:30 AM</em></div><span className="care-date">24<br /><small>OCT</small></span></div>
        <div className="care-orbit care-orbit--one" /><div className="care-orbit care-orbit--two" />
      </>}
      {project.visual === 'learn' && <>
        <div className="learn-copy"><small>YOUR NEXT CHAPTER</small><strong>Make learning<br />a daily thing.</strong><span>Keep your curiosity in motion.</span></div>
        <div className="learn-stack"><div><span>✳</span><small>DESIGN</small><b>Think in systems</b><i><em /></i></div><div><span>◒</span><small>CODE</small><b>JavaScript, made clear</b><i><em /></i></div><div><span>⌘</span><small>PRODUCT</small><b>Build with intention</b><i><em /></i></div></div>
      </>}
      {project.visual === 'pulse' && <>
        <div className="pulse-title"><small>YOUR CODE, AT A GLANCE</small><strong>Dev activity<span>.</span></strong></div>
        <div className="pulse-card"><div className="pulse-metric"><small>CONTRIBUTIONS</small><b>1,284 <span>↑ 18%</span></b></div><div className="pulse-bars">{[40, 65, 48, 78, 56, 90, 61, 73, 48, 83, 59, 96, 69, 52, 78, 61, 88, 55, 73, 96].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div><div className="pulse-foot"><span>LESS</span><i /><i /><i /><i /><span>MORE</span></div></div>
        <div className="pulse-sticker"><GitBranch size={17} /> OPEN SOURCE<br />IN PROGRESS</div>
      </>}
      {project.visual === 'green' && <>
        <div className="green-sun" /><div className="green-copy"><small>FROM AROUND THE CORNER</small><strong>Fresh from<br />your neighbors.</strong><span>Local harvest, delivered.</span></div>
        <div className="green-produce"><span>🥑</span><span>🍋</span><span>🍅</span><span>🥬</span></div><div className="green-basket">YOUR BASKET <b>03</b> <ArrowUpRight size={12} /></div>
      </>}
    </div>
  );
}

function AboutMeSection({ linkedin }) {
  return (
    <section className="about-section section-wrap" id="about">
      <div className="about-glass glass-panel" data-reveal>
        <div className="about-aside">
          <span className="section-kicker">01 / ABOUT</span>
          <figure className="about-photo-frame">
            <img src="/arun-choudhry.png" alt="Portrait of Arun Choudhry" loading="lazy" decoding="async" />
          </figure>
        </div>
        <div className="about-copy">

          <h2 id="about-title">Hello, I am<br /><span>Arun Choudhry</span></h2>
          <div className="professional-summary" aria-labelledby="professional-summary-title">
            <div className="professional-summary-head"><span id="professional-summary-title"><Code2 size={14} /> PROFESSIONAL SUMMARY</span><small>JAVA · REACT · SPRING BOOT</small></div>
            <p>Java & React Full-Stack Developer with a B.Tech in Computer Science, skilled in building responsive web applications using React, Spring Boot, REST APIs, and databases. Currently pursuing CDAC Advanced Computing, with a focus on clean code and practical software solutions.</p>
          </div>
          <div className="about-education">
            <span className="education-label">EDUCATION</span>
            <div className="education-item"><small>2024</small><b>B.Tech · Computer Science Engineering</b></div>
            <div className="education-item"><small>Aug 2026 — Feb 2027</small><b>CDAC · Advanced Computing</b></div>
          </div>
          <a className="about-linkedin-link" href={linkedin} target="_blank" rel="noreferrer"><span className="linkedin-mark" aria-hidden="true">in</span> VIEW LINKEDIN PROFILE <ArrowUpRight size={14} /></a>
        </div>
      </div>
    </section>
  );
}

function ProjectDialog({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;
    const onKeyDown = (event) => { if (event.key === 'Escape') onClose(); };
    document.body.classList.add('dialog-open');
    document.addEventListener('keydown', onKeyDown);
    return () => { document.body.classList.remove('dialog-open'); document.removeEventListener('keydown', onKeyDown); };
  }, [project, onClose]);

  if (!project) return null;
  return (
    <div className="dialog-scrim" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="project-dialog glass-panel" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title">
        <button className=" dialog-x glass-button" onClick={onClose} aria-label="Close project details"><X size={18} /></button>
        <ProjectVisual project={project} />
        <div className="dialog-info">
          <div className="eyebrow"><span>{project.number} / PROJECT CASE</span><span>{project.type}</span><span>{project.year}</span></div>
          <h2 id="project-dialog-title">{project.title}<span>.</span></h2>
          <p>{project.description}</p>
          <h3>WHAT'S INSIDE</h3>
          <ul>{project.highlights.map((highlight) => <li key={highlight}><Check size={15} />{highlight}</li>)}</ul>
          <div className="dialog-stack">{project.stack.map((item) => <span key={item}>{item}</span>)}</div>
          <div className="dialog-actions"><a href={project.demo} target="_blank" rel="noreferrer" className="button button-glass dialog-live"><ExternalLink size={16} /> Open live demo <ArrowUpRight size={16} /></a><a href={profile.linkedin} target="_blank" rel="noreferrer" className="button button-glass dialog-linkedin"><span className="linkedin-mark" aria-hidden="true">in</span> LinkedIn profile <ArrowUpRight size={16} /></a></div>
        </div>
      </section>
    </div>
  );
}

function CertificateDialog({ certificate, onClose }) {
  useEffect(() => {
    if (!certificate) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') onClose(); };
    document.body.classList.add('dialog-open');
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.classList.remove('dialog-open');
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [certificate, onClose]);

  if (!certificate) return null;
  return (
    <div className="certificate-dialog-scrim" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="certificate-dialog glass-panel" role="dialog" aria-modal="true" aria-labelledby="certificate-preview-title">
        <button type="button" className=" dialog-x glass-button" onClick={onClose} aria-label="Close certificate preview"><X size={18} /></button>
        <div className="certificate-preview">
          <span className="certificate-preview-label">SAMPLE CERTIFICATE · PREVIEW</span>
          <span className="certificate-preview-seal"><Award size={30} /></span>
          <p>Certificate of completion</p>
          <h2 id="certificate-preview-title">{certificate.title}</h2>
          <span className="certificate-preview-track">{certificate.track}</span>
          <div className="certificate-preview-recipient">Prepared as a sample for Arun Choudhry</div>
          <div className="certificate-preview-footer">Demo layout only · replace with your issued certificate</div>
        </div>
        <p className="certificate-preview-note">This is a placeholder preview, not an issued credential. Add your certificate image or PDF and verification details here.</p>
      </section>
    </div>
  );
}

function App() {
  const [bootPhase, setBootPhase] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'done' : 'loading');
  const [activeProject, setActiveProject] = useState(0);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('home');
  const navLinksRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [contactStatus, setContactStatus] = useState('');
  const [contactStatusType, setContactStatusType] = useState('');
  const [isSendingContact, setIsSendingContact] = useState(false);
  const carouselStart = useRef(null);
  const cursorRef = useRef(null);
  const projectsRef = useRef(null);
  const orbitRef = useRef(null);
  const orbitOffsetRef = useRef(0);
  const lastOrbitInteractionRef = useRef(Date.now());
  const { email, linkedin, name, mobile } = profile;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const exitTimer = window.setTimeout(() => setBootPhase('leaving'), 4300);
    const removeTimer = window.setTimeout(() => setBootPhase('done'), 4900);
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let frame = 0;
    let targetY = window.scrollY;
    let lastWheelAt = 0;
    const maximumScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const cancelSmoothing = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      targetY = window.scrollY;
    };
    const animateScroll = () => {
      const currentY = window.scrollY;
      const remaining = targetY - currentY;
      if (Math.abs(remaining) < 0.8) {
        window.scrollTo({ top: targetY, behavior: 'instant' });
        frame = 0;
        return;
      }
      window.scrollTo({ top: currentY + remaining * 0.24, behavior: 'instant' });
      frame = window.requestAnimationFrame(animateScroll);
    };
    const handleWheel = (event) => {
      const nestedScroll = event.target instanceof Element && event.target.closest('.project-dialog, .certificate-dialog, textarea, input, select, [contenteditable="true"]');
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.deltaY === 0 || nestedScroll) {
        if (frame) cancelSmoothing();
        return;
      }
      event.preventDefault();
      const now = performance.now();
      if (!frame || now - lastWheelAt > 180) targetY = window.scrollY;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      targetY = Math.max(0, Math.min(maximumScroll(), targetY + event.deltaY * unit * 0.72));
      lastWheelAt = now;
      if (!frame) frame = window.requestAnimationFrame(animateScroll);
    };
    const cancelOnControl = (event) => {
      if (event.target instanceof Element && event.target.closest('a, button, [role="button"]')) cancelSmoothing();
    };
    const cancelOnScrollKey = (event) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) cancelSmoothing();
    };
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('pointerdown', cancelOnControl, { capture: true, passive: true });
    window.addEventListener('touchstart', cancelSmoothing, { passive: true });
    window.addEventListener('keydown', cancelOnScrollKey);
    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('pointerdown', cancelOnControl, true);
      window.removeEventListener('touchstart', cancelSmoothing);
      window.removeEventListener('keydown', cancelOnScrollKey);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const goToProject = (index) => {
    const target = (index + projects.length) % projects.length;
    const section = projectsRef.current;
    if (!section) return;
    orbitOffsetRef.current = 0;
    lastOrbitInteractionRef.current = Date.now();
    const scrollRange = section.offsetHeight - window.innerHeight;
    const sectionStart = window.scrollY + section.getBoundingClientRect().top;
    window.scrollTo({ top: sectionStart + Math.max(0, scrollRange) * (target / projects.length), behavior: 'smooth' });
  };
  const nextProject = () => goToProject(activeProject + 1);
  const previousProject = () => goToProject(activeProject - 1);

  useEffect(() => {
    const elements = document.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window)) { elements.forEach((element) => element.classList.add('visible')); return undefined; }
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -34px 0px' });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const sections = ['home', 'about', 'projects', 'certificates', 'skills', 'contact'].map((id) => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) setActiveNav(entry.target.id);
    }), { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const nav = navLinksRef.current;
    const activeLink = nav?.querySelector(`a[href="#${activeNav}"]`);
    if (!nav || !activeLink || nav.offsetParent === null) return undefined;

    const updateSelection = () => {
      const navRect = nav.getBoundingClientRect();
      const linkRect = activeLink.getBoundingClientRect();
      nav.style.setProperty('--selection-left', `${linkRect.left - navRect.left}px`);
      nav.style.setProperty('--selection-top', `${linkRect.top - navRect.top}px`);
      nav.style.setProperty('--selection-width', `${linkRect.width}px`);
      nav.style.setProperty('--selection-height', `${linkRect.height}px`);
      nav.classList.add('has-selection');
    };

    updateSelection();
    const observer = new ResizeObserver(updateSelection);
    observer.observe(nav);
    observer.observe(activeLink);
    window.addEventListener('resize', updateSelection);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateSelection);
    };
  }, [activeNav, menuOpen]);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;

    let frame = 0;
    let latestPointerEvent = null;
    const updateCursor = (event) => {
      if (event.pointerType === 'touch') return;
      latestPointerEvent = event;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const pointerEvent = latestPointerEvent;
        cursor.style.setProperty('--cursor-x', `${pointerEvent.clientX}px`);
        cursor.style.setProperty('--cursor-y', `${pointerEvent.clientY}px`);
        const isInteractive = pointerEvent.target instanceof Element && Boolean(pointerEvent.target.closest('a, button, input, textarea, [role="button"]'));
        cursor.classList.toggle('cursor-interactive', isInteractive);
        cursor.classList.add('cursor-visible');
        frame = 0;
      });
    };
    const hideCursor = () => cursor.classList.remove('cursor-visible', 'cursor-interactive');
    const handlePointerOut = (event) => { if (!event.relatedTarget) hideCursor(); };

    window.addEventListener('pointermove', updateCursor, { passive: true });
    window.addEventListener('pointerout', handlePointerOut, { passive: true });
    window.addEventListener('blur', hideCursor);
    return () => {
      window.removeEventListener('pointermove', updateCursor);
      window.removeEventListener('pointerout', handlePointerOut);
      window.removeEventListener('blur', hideCursor);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    let frame = 0;
    let autoplayTimer = 0;
    let targetProgress = 0;
    let displayedProgress = 0;
    let displayedRotationOffset = orbitOffsetRef.current;
    let lastFrameTime = 0;
    let lastActiveProject = -1;
    const projectCards = orbitRef.current?.querySelectorAll('.orbit-project-card') ?? [];
    const animateStack = (timestamp) => {
      const elapsed = lastFrameTime ? Math.min(48, timestamp - lastFrameTime) : 16;
      lastFrameTime = timestamp;
      const easing = 1 - Math.exp(-elapsed / (window.innerWidth <= 720 ? 95 : 150));
      displayedProgress += (targetProgress - displayedProgress) * easing;
      if (Math.abs(targetProgress - displayedProgress) < 0.00035) displayedProgress = targetProgress;
      displayedRotationOffset += (orbitOffsetRef.current - displayedRotationOffset) * easing;
      if (Math.abs(orbitOffsetRef.current - displayedRotationOffset) < 0.0005) displayedRotationOffset = orbitOffsetRef.current;

      const rotation = displayedProgress * Math.PI * 2 + displayedRotationOffset;
      const centerX = window.innerWidth;
      const centerY = window.innerHeight * (window.innerWidth <= 720 ? 0.6 : 0.58);
      const radiusX = window.innerWidth * 0.48;
      const radiusY = window.innerHeight * 0.5;
      projectCards.forEach((card, index) => {
        const angle = rotation + Math.PI - (index * Math.PI * 2 / projects.length);
        const depth = (1 - Math.cos(angle)) / 2;
        card.style.setProperty('--orbit-x', `${(centerX + Math.cos(angle) * radiusX).toFixed(2)}px`);
        card.style.setProperty('--orbit-y', `${(centerY + Math.sin(angle) * radiusY).toFixed(2)}px`);
        const cardDepth = String(Math.round(2 + depth * 18));
        if (card.style.zIndex !== cardDepth) card.style.zIndex = cardDepth;
      });
      const nextProjectIndex = Math.round(rotation / (Math.PI * 2 / projects.length)) % projects.length;
      if (nextProjectIndex !== lastActiveProject) {
        lastActiveProject = nextProjectIndex;
        setActiveProject(nextProjectIndex);
      }

      if (displayedProgress !== targetProgress || displayedRotationOffset !== orbitOffsetRef.current) frame = window.requestAnimationFrame(animateStack);
      else { frame = 0; lastFrameTime = 0; }
    };
    const updateOrbit = () => {
      const section = projectsRef.current;
      if (!section) return;
      const scrollRange = Math.max(1, section.offsetHeight - window.innerHeight);
      const sectionStart = window.scrollY + section.getBoundingClientRect().top;
      targetProgress = Math.max(0, Math.min(1, (window.scrollY - sectionStart) / scrollRange));
      if (!frame) frame = window.requestAnimationFrame(animateStack);
    };
    const scheduleAutoplay = () => {
      if (autoplayTimer) return;
      const wait = Math.max(300, 10000 - (Date.now() - lastOrbitInteractionRef.current));
      autoplayTimer = window.setTimeout(() => {
        autoplayTimer = 0;
        const section = projectsRef.current;
        const bounds = section?.getBoundingClientRect();
        const sectionVisible = bounds && bounds.top < window.innerHeight && bounds.bottom > 0;
        if (sectionVisible && !document.hidden && Date.now() - lastOrbitInteractionRef.current >= 10000) {
          orbitOffsetRef.current += Math.PI * 2 / projects.length;
          if (!frame) frame = window.requestAnimationFrame(animateStack);
          lastOrbitInteractionRef.current = Date.now();
        } else if (!sectionVisible || document.hidden) lastOrbitInteractionRef.current = Date.now();
        scheduleAutoplay();
      }, wait);
    };
    const handleScroll = () => {
      lastOrbitInteractionRef.current = Date.now();
      updateOrbit();
      scheduleAutoplay();
    };
    const handleResize = () => updateOrbit();
    updateOrbit();
    scheduleAutoplay();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      window.clearTimeout(autoplayTimer);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch { window.location.href = `mailto:${email}`; }
  };

  const sendContact = async (event) => {
    event.preventDefault();
    if (isSendingContact) return;
    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    const payload = Object.fromEntries(formData.entries());
    payload._subject = `Portfolio inquiry from ${payload.name}`;
    setIsSendingContact(true);
    setContactStatusType('sending');
    setContactStatus('Sending your message…');
    try {
      const response = await fetch(`https://formsubmit.co/ajax/${email}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success === false || result.success === 'false') {
        throw new Error(result.message || 'FormSubmit could not accept the message.');
      }
      setContactStatusType('success');
      setContactStatus('Thanks—your message was sent. I’ll be in touch soon.');
      formElement.reset();
    } catch {
      setContactStatusType('error');
      setContactStatus('Message not sent. Please try again or email me directly.');
    } finally {
      setIsSendingContact(false);
    }
  };

  const closeMenu = () => setMenuOpen(false);
  const handleSwipeStart = (event) => { carouselStart.current = { x: event.clientX, y: event.clientY }; };
  const openProjectFromPointer = (event) => {
    if (event.target.closest?.('a')) return;
    if (event.target.closest?.('.carousel-controls, .carousel-topline, .project-heading')) return;
    const cards = Array.from(orbitRef.current?.querySelectorAll('.orbit-project-card') ?? []);
    const hitCard = event.target.closest?.('.orbit-project-card');
    let projectIndex = hitCard ? cards.indexOf(hitCard) : -1;
    if (projectIndex < 0) {
      if (!event.target.closest?.('.carousel-window')) return;
      const candidates = cards.map((card, index) => {
        const rect = card.getBoundingClientRect();
        const containsPoint = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        return { index, containsPoint, distance: dx * dx + dy * dy };
      }).filter((candidate) => candidate.containsPoint).sort((a, b) => a.distance - b.distance);
      projectIndex = candidates[0]?.index ?? -1;
    }
    if (projectIndex >= 0) setSelectedProject(projects[projectIndex]);
  };
  const handleSwipeEnd = (event) => {
    if (carouselStart.current === null) return;
    const deltaX = event.clientX - carouselStart.current.x;
    const deltaY = event.clientY - carouselStart.current.y;
    carouselStart.current = null;
    if (Math.abs(deltaX) > 55 && Math.abs(deltaX) > Math.abs(deltaY)) {
      deltaX < 0 ? nextProject() : previousProject();
      return;
    }
  };

  return (
    <div className="portfolio-app">
      {bootPhase !== 'done' && <div className={`boot-splash${bootPhase === 'leaving' ? ' boot-splash-leaving' : ''}`} role="status" aria-label="Loading portfolio">
        <div className="boot-panel">
          <div className="boot-panel-topline"><span><i /> ARUN / PORTFOLIO</span><span>INTRO · 01</span></div>
          <div className="boot-orbit-stage" aria-hidden="true">
            <i className="boot-orbit boot-orbit-outer" />
            <i className="boot-orbit boot-orbit-inner" />
            <span className="boot-orbit-tag boot-tag-java">JAVA</span>
            <span className="boot-orbit-tag boot-tag-react">REACT</span>
            <span className="boot-orbit-tag boot-tag-spring">SPRING</span>
            <div className="boot-mark"><span>&lt;/&gt;</span><i /></div>
          </div>
          <div className="boot-identity"><span className="boot-kicker">DESIGN · CODE · BUILD</span><strong>{name}</strong><span className="boot-role">FULL STACK DEVELOPER</span></div>
          <div className="boot-load-state"><i /><span>Bringing ideas to life</span></div>
          <div className="boot-progress" aria-hidden="true"><i /></div>
          <div className="boot-panel-foot"><span>GOOD IDEAS, BUILT WELL</span><span>01 — 05</span></div>
        </div>
      </div>}//
      <div className="pointer-glow" ref={cursorRef} aria-hidden="true">
        <span className="pointer-glow-halo" />
      </div>
      <header className="glass-nav">
        <a className="brand" href="#home" onClick={closeMenu}><span className="brand-symbol"><img src="/arun-choudhry.png" alt="" /></span><span>ARUN<span className="brand-dot"> </span>&nbsp;CHOUDHRY</span></a>
        <nav ref={navLinksRef} className={menuOpen ? 'nav-links nav-open' : 'nav-links'} aria-label="Main navigation">
          <span className="nav-selection-glass" aria-hidden="true" />
          {[['home', 'Home'], ['about', 'About'], ['projects', 'Projects'], ['certificates', 'Certificates'], ['skills', 'Skills'], ['contact', 'Contact']].map(([id, label]) => <a key={id} href={`#${id}`} className={activeNav === id ? 'nav-current' : ''} aria-current={activeNav === id ? 'location' : undefined} onClick={closeMenu}>{label}</a>)}
        </nav>
        <a className="nav-resume" href="/resume.pdf" target="_blank" rel="noreferrer"><ArrowUpRight size={14} /> <span>Resume</span></a>
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}>{menuOpen ? <X /> : <Menu />}</button>
      </header>

      <main>
        <section className="hero section-wrap" id="home">
          <InteractiveDotCanvas />
          <div className="hero-content" data-reveal>
            <div className="availability glass-chip"><span className="online-dot" /> OPEN TO OPPORTUNITIES <span className="chip-divider"></span></div>
            <h1>Full Stack Developer & <span className="gradient-type">JAVA Developer</span></h1>
            <div className="hero-buttons"><a href="#projects" className="button button-glass">Explore my work <ArrowDownRight size={17} /></a><a href="/resume.pdf" target="_blank" rel="noreferrer" className="button button-glass"><ArrowUpRight size={15} /> View resume</a></div>
          </div>
          <div className="hero-art" data-reveal>
            <div className="hero-orbit hero-orbit-outer" /><div className="hero-orbit hero-orbit-inner" />
            <div className="hero-glass-card hero-terminal glass-panel">
              <div className="terminal-bar"><span><i /><i /><i /></span><span>developer.java</span><Code2 size={14} /></div>
              <div className="code-sample"><span className="code-muted">// where ideas meet implementation</span><br /><span className="code-purple">public class</span> <span className="code-blue">Developer</span> {'{'}<br /><span className="code-indent" /><span className="code-purple">private final</span> <span className="code-blue">String</span> craft = <span className="code-green">"full stack"</span>;<br /><span className="code-indent" /><span className="code-purple">private final</span> <span className="code-blue">String</span> mindset = <span className="code-green">"always curious"</span>;<br /><span className="code-indent" /><span className="code-pink">&lt;Build /&gt;</span> <span className="code-muted">// repeat</span><br />{'}'}</div>
              <div className="terminal-footer"><span className="terminal-live"><span /> ALL SYSTEMS CURIOUS</span><span>JAVA&nbsp; × &nbsp;REACT</span></div>
            </div>
            <div className="orbit-glass orbit-glass-a glass-panel"><span className="orbit-icon orbit-icon-java">J</span><span>JAVA</span></div>
            <div className="orbit-glass orbit-glass-b glass-panel"><span className="orbit-icon orbit-icon-react">✳</span><span>REACT</span></div>
            <div className="orbit-glass orbit-glass-c glass-panel"><span className="orbit-icon orbit-icon-api"><Layers3 size={19} /></span><span>APIs</span></div>
            <div className="orbit-glass orbit-glass-d glass-panel"><span className="orbit-icon orbit-icon-spring">SB</span><span>SPRING BOOT</span></div>
          </div>
          <div className="hero-scroll-cue"><span>SCROLL TO EXPLORE</span><ArrowDown size={15} aria-hidden="true" /></div>
        </section>

        <AboutMeSection linkedin={linkedin} />

        <section className="projects-section section-wrap" id="projects" ref={projectsRef} onClickCapture={openProjectFromPointer}>
          <div className="projects-sticky" style={{ '--active-project-hue': projects[activeProject]?.hue ?? '194' }}>
            <div className="project-sticky-header">
              <div className="section-heading project-heading" data-reveal><div><span className="section-kicker">02 / PROJECTS</span><h2>Ideas in <span>Motion</span><span className="heading-period"></span></h2></div>
              </div>
              <div className="carousel-topline"><span>SCROLL TO ROTATE CLOCKWISE</span></div>
            </div>
            <div className="carousel-window" onPointerDown={handleSwipeStart} onPointerUp={handleSwipeEnd} onPointerCancel={() => { carouselStart.current = null; }}>
              <div className="orbit-scene">
                <div className="carousel-ring" ref={orbitRef}>
                  {projects.map((project, index) => <article aria-hidden={index !== activeProject} className={`orbit-project-card${index === activeProject ? ' orbit-project-active' : ''}`} key={project.id} style={{ '--orbit-x': '52vw', '--orbit-y': '58vh' }}>
                    <div className="orbit-card-inner">
                      <button type="button" tabIndex={index === activeProject ? 0 : -1} className="button button-glass rotating-project-open" onClick={() => setSelectedProject(project)} aria-label={`Open ${project.title} project details`}>
                        <ProjectVisual project={project} />
                        <div className="rotating-project-copy"><span className="project-type">{project.type}</span><h3>{project.title}</h3></div>
                      </button>
                      <a tabIndex={index === activeProject ? 0 : -1} className="project-repo" href={project.demo} target="_blank" rel="noreferrer" aria-label={`Open ${project.title} live demo`}><ExternalLink size={13} /> Live demo</a>
                    </div>
                  </article>)}
                </div>
              </div>
            </div>
            <div className="carousel-controls"><div className="carousel-arrows"><button className="button button-glass round-control" onClick={previousProject} aria-label="Previous project"><ArrowLeft size={17} /></button><button className="button button-glass round-control" onClick={nextProject} aria-label="Next project"><ArrowRight size={17} /></button></div><div className="carousel-pagination" aria-label="Choose a project">{projects.map((project, index) => <button key={project.id} onClick={() => goToProject(index)} className={`button button-glass pagination-dot${index === activeProject ? ' dot-current' : ''}`} aria-label={`Show project ${index + 1}: ${project.title}`} aria-current={index === activeProject ? 'true' : undefined} />)}</div></div>
          </div>
        </section>

        <section className="certificates-section section-wrap" id="certificates">
          <div className="section-heading certificates-heading" data-reveal>
            <div><span className="section-kicker">03 / CERTIFICATES</span><h2>Learning in <span>practice</span><span className="heading-period"></span></h2></div>
          </div>
          <div className="certificate-grid">
            {certificateSamples.map((certificate, index) => <article className="certificate-card glass-panel" key={certificate.number} data-reveal style={{ '--delay': `${index * 80}ms` }}>
              <div className="certificate-card-top"><span>{certificate.number} / SAMPLE</span><span className="certificate-seal"><Award size={18} /></span></div>
              <span className="certificate-track">{certificate.track}</span>
              <h3>{certificate.title}</h3>
              <p>{certificate.detail}</p>
              <div className="certificate-credential"><BadgeCheck size={15} /><span>Issuer and verification link to add</span></div>
              <button type="button" className="button button-glass certificate-show-button" onClick={() => setSelectedCertificate(certificate)}><span>Show certificate</span><ArrowUpRight size={15} /></button>
            </article>)}
          </div>
        </section>

        <section className="stack-section section-wrap" id="skills">
          <div className="section-heading" data-reveal><div><span className="section-kicker">04 / SKILLS</span><h2>Fluent from <span>front</span><br />to back<span className="heading-period"></span></h2></div></div>
          <div className="skill-grid">
            {skillGroups.map((group, groupIndex) => <article className="skill-card glass-panel" key={group.title} data-reveal style={{ '--delay': `${groupIndex * 90}ms` }}><div className="skill-card-head"><GlassIcon><span>{String(groupIndex + 1).padStart(2, '0')}</span></GlassIcon><h3>{group.title}</h3></div><div className="skill-chips">{group.items.map((item, index) => <span className={`skill-chip${index === 0 ? ' skill-chip-hot' : ''}`} key={item}>{item}</span>)}</div></article>)}
          </div>
        </section>

        <section className="contact-section section-wrap" id="contact">
          <div className="contact-heading" data-reveal><span className="section-kicker">05 / CONTACT</span><h2>Let’s Connect</h2><p>Have a role, project, or interesting problem? Tell me a little about it.</p></div>
          <div className="contact-layout" data-reveal>
            <form className="contact-form glass-panel" action={`https://formsubmit.co/${email}`} method="POST" onSubmit={sendContact}>
              <label>Your name<input name="name" type="text" placeholder="How should I address you?" required /></label>
              <label>Your email<input name="email" type="email" placeholder="you@company.com" required /></label>
              <label>A little about it<textarea name="message" rows="4" placeholder="What are you thinking about building?" required /></label>
              <div className="form-footer"><button type="submit" className="button button-glass" disabled={isSendingContact}>{isSendingContact ? 'Sending…' : 'Write to me'} <Send size={15} /></button><span>Send your message directly from this form.</span></div>
              {contactStatus && <p className={`form-status form-status-${contactStatusType}`} role={contactStatusType === 'error' ? 'alert' : 'status'}>{contactStatus}</p>}
            </form>
            <aside className="contact-details">
              <span className="contact-eyebrow"><span className="online-dot" /> OPEN TO OPPORTUNITIES</span>
              <h3>Make the<br />first move.</h3>
              <p>Good conversations can start with a small hello.</p>
              <button className="button button-glass email-copy" onClick={copyEmail}>{copied ? <Check size={16} /> : <Copy size={15} />}{copied ? 'Email copied' : email}</button>
              <a className="phone-contact" href={`tel:${mobile}`}><Phone size={15} /> {mobile}</a>
              <a className="linkedin-profile glass-panel" href={linkedin} target="_blank" rel="noreferrer"><span className="linkedin-badge"><span className="linkedin-mark" aria-hidden="true">in</span></span><span><small>CONNECT ON LINKEDIN</small><b>{name}</b></span><ArrowUpRight size={17} /></a>
              <a className="resume-link" href="/resume.pdf" target="_blank" rel="noreferrer"><ExternalLink size={15} /> Open my resume <span>PDF · 1 PAGE</span></a>
            </aside>
          </div>
        </section>
      </main>

      <footer className="footer section-wrap"><a className="brand footer-brand" href="#home"></a><span>CRAFTED WITH CURIOSITY <span className="footer-spark">✳</span> © {new Date().getFullYear()} {name.toUpperCase()}</span><a href="#home" className="back-top">BACK TO TOP <ArrowUpRight size={14} /></a></footer>
      <ProjectDialog project={selectedProject} onClose={() => setSelectedProject(null)} />
      <CertificateDialog certificate={selectedCertificate} onClose={() => setSelectedCertificate(null)} />
    </div>
  );
}

export default App;
