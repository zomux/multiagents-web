import React, {useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import Head from '@docusaurus/Head';
import clsx from 'clsx';
import styles from './styles.module.css';
import people from './people.json';
import papers from './papers.json';

const OPENREVIEW = 'https://openreview.net/group?id=AAAI.org/2027/Workshop/WMAC';
const DESCRIPTION = 'WMAC 2027: an AAAI-27 workshop on measuring collective intelligence in multi-agent and sub-agent systems. Montréal, February 23, 2027.';
const EVENT_JSONLD = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Event',
  name: 'WMAC 2027: Measuring Collective Intelligence in Agentic Systems',
  startDate: '2027-02-22',
  endDate: '2027-02-23',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  location: {'@type': 'Place', name: 'AAAI-27', address: {'@type': 'PostalAddress', addressLocality: 'Montréal', addressCountry: 'CA'}},
  description: DESCRIPTION,
});

const SECTIONS = [
  ['speakers', 'Speakers'],
  ['schedule', 'Schedule'],
  ['organizers', 'Organizers'],
  ['papers', 'Papers'],
  ['series', 'Past editions'],
  ['overview', 'Overview'],
  ['topics', 'Topics'],
  ['dates', 'Dates'],
  ['submit', 'Submit'],
  ['sponsors', 'Sponsors'],
];

const MILESTONES = [
  ['Submissions due', 'November 20, 2026 · 23:59 AoE', '2026-11-20T23:59:00-12:00'],
  ['Notifications', 'December 10, 2026', '2026-12-10T23:59:00-12:00'],
  ['Workshop begins', 'February 23, 2027', '2027-02-23T08:30:00-05:00'],
];

const TOPICS = [
  ['📏', 'Metrics & evaluation methodologies', 'Coordination, communication efficiency, specialization, and robustness.'],
  ['🧪', 'Benchmarks, environments & simulations', 'Reproducible tests of collaboration and competition.'],
  ['∑', 'Foundations & theories', 'Definitions and scaling laws for collective intelligence.'],
  ['🌳', 'Hierarchical & sub-agent architectures', 'Measuring planner–executor and manager–worker systems.'],
  ['🤝', 'Human–agent collectives', 'Mixed human–AI teams and collective decisions.'],
  ['🚀', 'Applications', 'Case studies of collective performance, successful or not.'],
];

/* Accepted industry demos, 20 minutes each with a 5-minute switch between. `org` picks a logo from LOGOS when known. */
const DEMOS = [
  {title: 'AgentCore Memory', presenter: 'Jiarong Jiang', org: 'Amazon Web Services'},
  {title: 'MonopolyBench', presenter: 'Kushagra Bharti'},
];

/* [start, title, minutes, kind, detail]. The detail is the speaker's name for a
   talk (Aaron Courville can only do mornings), the icon for a break, the paper ids
   for the 15-minute spotlights, and a short description otherwise. Talk order is a placeholder until it is decided. */
const SCHEDULE = [
  ['08:30', 'Opening remarks', 5, '', 'Organizers'],
  ['08:35', 'Invited talk 1', 45, 'talk', 'Aaron Courville'],
  ['09:20', 'Spotlight talks', 30, 'oral', ['OiOgjjXlJK', 'jKYIyfaiIg']],
  ['09:50', 'Coffee break', 20, 'brk', 'coffee'],
  ['10:10', 'Invited talk 2', 45, 'talk', 'Zhijing Jin'],
  ['10:55', 'Lightning talks', 40, 'oral', 'Eight 5-minute talks. Papers to be announced.'],
  ['11:35', 'Poster session', 60, 'poster', '20 posters.'],
  ['12:35', 'Lunch break', 85, 'brk', 'lunch'],
  ['14:00', 'Breakout discussions', 45, 'hl', 'Small groups around posted questions: what to measure, how to compare systems, how to evaluate human–agent teams. Each group reports back.'],
  ['14:45', 'Industry demo session', 45, 'hl', DEMOS],
  ['15:30', 'Coffee break', 20, 'brk', 'coffee'],
  ['15:50', 'Invited talk 3', 45, 'talk', 'Joel Z. Leibo'],
  ['16:35', 'Invited talk 4', 45, 'talk', 'Bo An'],
  ['17:20', 'Panel discussion', 45, 'panel'],
  ['18:05', 'Awards & closing', 10, '', 'Organizers'],
];

/* Start time plus a length in minutes, as HH:MM. */
function endTime(start, minutes) {
  const [h, m] = start.split(':').map(Number);
  const t = h * 60 + m + minutes;
  return [Math.floor(t / 60), t % 60].map(n => String(n).padStart(2, '0')).join(':');
}

/* The "HH:MM" it is now in Montréal on the workshop day, else null.
   Add ?now=HH:MM to the address to preview it on any day. */
function workshopClock() {
  const preview = /[?&]now=(\d{2}:\d{2})\b/.exec(window.location.search);
  if (preview) return preview[1];
  const f = {};
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date()).forEach(p => { f[p.type] = p.value; });
  return `${f.year}-${f.month}-${f.day}` === '2027-02-23' ? `${f.hour}:${f.minute}` : null;
}

const ICONS = {
  coffee: <path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 2.5v3M12.5 2.5v3" />,
  lunch: <path d="M4 2.5v5a3 3 0 0 0 6 0v-5M7 2.5v19M19 14V2.5c-3 1.5-4 5-4 8.5v3zM19 14v7.5" />,
};

function Avatar({person}) {
  return <img className={styles.avatar} src={`/2027/${person.image}.webp`} alt="" loading="lazy" width="60" height="60" />;
}

function SlotBody({start, name, kind, detail}) {
  if (kind === 'talk') {
    const p = people.speakers.find(x => x.name === detail);
    return (
      <div className={styles.slotTalk}>
        <Avatar person={p} />
        <div>
          <div className={styles.slotKind}>{name}</div>
          <h3>{p.name}</h3>
        </div>
      </div>
    );
  }
  if (kind === 'brk') {
    return <h3><svg className={styles.slotIcon} viewBox="0 0 24 24" aria-hidden="true">{ICONS[detail]}</svg>{name}</h3>;
  }
  if (kind === 'panel') {
    const panel = people.speakers.filter(x => x.status === 'Confirmed');
    return (
      <>
        <h3>{name}</h3>
        <p>{panel.map(x => x.name).join(', ')}</p>
        <div className={styles.faces}>{panel.map(x => <Avatar key={x.name} person={x} />)}</div>
      </>
    );
  }
  if (detail === DEMOS) {
    return (
      <>
        <h3>{name}</h3>
        <ol className={clsx(styles.timed, styles.demos)}>
          {DEMOS.map(({title, presenter, org}, i) => (
            <li key={title}>
              <time>{endTime(start, i * 25)} – {endTime(start, i * 25 + 20)}</time>
              <span>{org && <img src={`/2027/${LOGOS[org][0]}`} alt={org} style={{height: LOGOS[org][1]}} loading="lazy" />}<span>{title}<small>{presenter}</small></span></span>
            </li>
          ))}
        </ol>
      </>
    );
  }
  if (Array.isArray(detail)) {
    return (
      <>
        <h3>{name}</h3>
        <ol className={styles.timed}>
          {detail.map((id, i) => (
            <li key={id}>
              <time>{endTime(start, i * 15)}</time>
              <a href={`https://openreview.net/forum?id=${id}`} target="_blank" rel="noopener noreferrer">{papers.find(p => p.id === id).title}</a>
            </li>
          ))}
        </ol>
      </>
    );
  }
  return <><h3>{name}</h3>{detail && <p>{detail}</p>}</>;
}

function Agenda() {
  const [now, setNow] = useState(null);
  useEffect(() => {
    const tick = () => setNow(workshopClock());
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);
  return (
    <ol className={styles.agenda}>
      {SCHEDULE.map(([start, name, dur, kind, detail]) => {
        const end = endTime(start, dur);
        const live = now && now >= start && now < end;
        return (
          <li key={start} className={clsx(styles.slot, kind && styles[kind], live && styles.isNow)}>
            <div className={styles.slotTime}>{start} <span>– {end}</span>{live && <b className={styles.nowTag}>Now</b>}</div>
            <div><SlotBody start={start} name={name} kind={kind} detail={detail} /></div>
          </li>
        );
      })}
    </ol>
  );
}

const DATES = [
  ['Oct 2, 2026', 'Call for participation', true],
  ['Nov 20, 2026', 'Paper submission deadline', true],
  ['Dec 10, 2026', 'Notification of acceptance', true],
  ['Feb 23, 2027', 'Workshop, Montréal'],
];

/* Institution -> [file in static/2027, display height in px]. An institution that is
   not listed shows its name instead. */
const LOGOS = {
  'Amazon Web Services': ['logos/aws.svg', 22],
  'Apple': ['logos/apple.svg', 28],
  'Columbia University': ['logos/columbia.svg', 28],
  'EPFL': ['logos/epfl.svg', 32],
  'Google DeepMind': ['logos/deepmind.png', 28],
  "King's College London": ['logos/kcl.svg', 34],
  'LinkedIn': ['logos/linkedin.svg', 28],
  'Microsoft': ['logos/microsoft.svg', 26],
  'Mila': ['logos/mila.svg', 28],
  'Nanyang Technological University': ['logos/ntu.png', 38],
  'OpenAgents': ['logos/openagents.png', 36],
  'Salesforce': ['salesforce.svg', 38],
  'Thomson Reuters Labs': ['logos/thomson-reuters.svg', 22],
  'Université de Montréal': ['logos/udem.svg', 19],
  'University of British Columbia': ['logos/ubc.svg', 32],
  'University of Toronto': ['logos/toronto.png', 48],
  'Vector Institute': ['logos/vector.png', 48],
  'University of Washington': ['logos/uw.svg', 28],
  'University of Waterloo': ['logos/waterloo.png', 40],
};

function Affiliation({person}) {
  return (
    <div className={styles.affs}>
      {person.affiliation.split(' · ').map(name => {
        const logo = LOGOS[name];
        return logo
          ? <img key={name} src={`/2027/${logo[0]}`} alt={name} style={{height: logo[1]}} loading="lazy" />
          : <span key={name}>{name}</span>;
      })}
      {person.role && <span>{person.role}</span>}
    </div>
  );
}

function initials(name) {
  return name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

/* Drifting agent network drawn behind the hero text. */
function useNetworkCanvas(ref) {
  useEffect(() => {
    const c = ref.current;
    if (!c || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const ctx = c.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, nodes = [], raf = 0;
    const resize = () => {
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = Array.from({length: Math.round(w * h / 18000)}, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: 2 + Math.random() * 2.5,
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const col = '120,210,240';
      for (const a of nodes) {
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;
      }
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 140) {
          ctx.strokeStyle = `rgba(${col},${.35 * (1 - d / 140)})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      for (const a of nodes) {
        ctx.fillStyle = `rgba(${col},.6)`;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.283); ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    resize(); draw();
    window.addEventListener('resize', resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [ref]);
}

function Countdown() {
  const [state, setState] = useState(null);
  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      const m = MILESTONES.find(x => new Date(x[2]) > now);
      if (!m) { setState({done: true}); return; }
      const ms = new Date(m[2]) - now;
      setState({label: m[0], date: m[1], d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60});
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);
  if (state && state.done) return null;
  const s = state || {label: 'Submissions due', date: 'November 20, 2026 · 23:59 AoE', d: '–', h: '–', m: '–'};
  return (
    <div className={styles.countdownWrap}>
      <div className={styles.countdown} aria-live="polite">
        <div><span>{s.label}</span><b>{s.date}</b></div>
        <div className={styles.cdUnits}>
          <p><b>{s.d}</b>days</p><p><b>{s.h}</b>hours</p><p><b>{s.m}</b>min</p>
        </div>
      </div>
    </div>
  );
}

function Hero() {
  const canvas = useRef(null);
  useNetworkCanvas(canvas);
  return (
    <header className={styles.hero}>
      <div className={styles.heroBg} aria-hidden="true"><canvas ref={canvas} /></div>
      <div className={clsx(styles.wrap, styles.heroInner)}>
        <div>
          <p className={styles.eyebrow}>AAAI-27 Workshop · Third edition of WMAC</p>
          <h1 className={styles.title}>Measuring Collective Intelligence in Agentic Systems</h1>
          <ul className={styles.facts}>
            <li><svg viewBox="0 0 24 24"><path d="M7 2v3M17 2v3M3 9h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg>Tuesday, February 23, 2027 <small>(one-day workshop)</small></li>
            <li><svg viewBox="0 0 24 24"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>Montréal, Canada · co-located with AAAI-27</li>
          </ul>
          <div className={styles.cta}>
            <Link className={clsx(styles.btn, styles.primary)} href={OPENREVIEW}>Submit on OpenReview <span aria-hidden="true">↗</span></Link>
            <a className={clsx(styles.btn, styles.ghost)} href="#dates">Important dates</a>
          </div>
        </div>
      </div>
      <span className={styles.credit}>Palais des congrès de Montréal · AAAI-27 venue</span>
      <Countdown />
    </header>
  );
}

function SectionNav({active}) {
  return (
    <nav className={styles.subnav} aria-label="Page sections">
      <div className={clsx(styles.wrap, styles.subnavInner)}>
        {SECTIONS.map(([id, label]) => (
          <a key={id} href={`#${id}`} className={clsx(active === id && styles.active)}>{label}</a>
        ))}
      </div>
    </nav>
  );
}

function Section({id, alt, label, kicker, title, sub, children}) {
  return (
    <section id={id} aria-label={label} className={clsx(styles.section, alt && styles.alt)}>
      <div className={styles.wrap}>
        {kicker && <p className={styles.kicker}>{kicker}</p>}
        {title && <h2 className={styles.h2}>{title}</h2>}
        {sub && <p className={styles.sub}>{sub}</p>}
        {children}
      </div>
    </section>
  );
}

function Person({person}) {
  const face = person.image
    ? <img src={`/2027/${person.image}.webp`} alt="" loading="lazy" width="112" height="112" />
    : <div className={styles.initials} aria-hidden="true">{initials(person.name)}</div>;
  return (
    <article className={styles.person}>
      {face}
      <div>
        <h3>{person.url ? <a href={person.url} target="_blank" rel="noopener noreferrer" className={styles.personLink}>{person.name}</a> : person.name}</h3>
        <Affiliation person={person} />
        {person.bio && <p className={styles.bio}>{person.bio}</p>}
      </div>
    </article>
  );
}

export default function CFP2027() {
  const root = useRef(null);
  const [active, setActive] = useState('speakers');
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const el = root.current;
    el.classList.add(styles.js);
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add(styles.in); io.unobserve(e.target); }
    }), {threshold: .12});
    el.querySelectorAll(`.${styles.reveal}`).forEach((n, i) => { n.style.transitionDelay = `${(i % 4) * 60}ms`; io.observe(n); });
    const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }), {rootMargin: '-45% 0px -50% 0px'});
    SECTIONS.forEach(([id]) => { const s = document.getElementById(id); if (s) spy.observe(s); });
    const onScroll = () => setShowTop(window.scrollY > 700);
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => { io.disconnect(); spy.disconnect(); window.removeEventListener('scroll', onScroll); };
  }, []);

  return (
    <div ref={root} className={styles.page}>
      <Head><script type="application/ld+json">{EVENT_JSONLD}</script></Head>
      <Hero />
      <SectionNav active={active} />

      <Section id="speakers" title={<>Invited Participants <small className={styles.tag}>(Tentative)</small></>}>
        <div className={styles.people}>
          {people.speakers.map(({role, ...p}) => <Person key={p.name} person={p} />)}
        </div>
      </Section>

      <Section id="schedule" alt label="Schedule">
        <Agenda />
      </Section>

      <Section id="organizers" title="Organizers">
        <div className={styles.people}>
          {people.organizers.map(({bio, ...p}) => <Person key={p.name} person={p} />)}
        </div>
      </Section>

      <Section id="papers" alt title="Accepted papers">
        <ol className={styles.papers}>
          {papers.map((p, i) => (
            <li key={p.id}>
              <span>{i + 1}</span>
              <a href={`https://openreview.net/forum?id=${p.id}`} target="_blank" rel="noopener noreferrer">{p.title}</a>
              <p>{p.authors}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="series" title="Third edition of WMAC">
        <div className={styles.editions}>
          <Link className={clsx(styles.ed, styles.reveal)} to="/2025-agenda/"><span>AAAI-25 · Workshop · Philadelphia</span><h3>WMAC 2025</h3><div className={styles.nums}><p><b>33</b>submissions</p><p><b>178</b>registered</p></div></Link>
          <Link className={clsx(styles.ed, styles.reveal)} to="/2026/"><span>AAAI-26 · Bridge Program · Singapore</span><h3>WMAC 2026</h3><div className={styles.nums}><p><b>42</b>submissions</p><p><b>360</b>registered</p></div></Link>
          <div className={clsx(styles.ed, styles.now, styles.reveal)}><span>AAAI-27 · Workshop · Montréal</span><h3>WMAC 2027</h3><div className={styles.nums}><p><b>124</b>submissions</p><p><b>&nbsp;</b>registered</p></div></div>
        </div>
      </Section>

      <Section id="overview" alt title="Overview: The Measurement Gap">
        <div className={styles.twoCol}>
          <p>Real systems now run on teams of agents, often with people in the loop. Standard benchmarks still score one model on one task, so they miss coordination cost, specialization, and whether adding an agent helps at all. WMAC 2027 asks: <strong>how do we know a group of agents is working well together?</strong></p>
          <aside className={styles.questions}>
            <ol>
              <li><span>1</span><p><b>What</b> should we measure beyond task success?</p></li>
              <li><span>2</span><p><b>How</b> can we measure it reproducibly?</p></li>
              <li><span>3</span><p><b>When</b> do collectives beat individuals?</p></li>
            </ol>
          </aside>
        </div>
      </Section>

      <Section id="topics" title="Topics of interest">
        <div className={styles.cards}>
          {TOPICS.map(([ico, h, p]) => (
            <article key={h} className={clsx(styles.card, styles.reveal)}><div className={styles.ico}>{ico}</div><h3>{h}</h3><p>{p}</p></article>
          ))}
        </div>
      </Section>

      <Section id="dates" alt title="Important dates">
        <div className={styles.dates}>
          {DATES.map(([d, label, done]) => (
            <div key={d} className={clsx(styles.date, done && styles.done)}><b>{d}</b><span>{label}</span></div>
          ))}
        </div>
      </Section>

      <Section id="submit" title="Submission guidelines">
        <ul className={styles.checks}>
          <li><b>Format:</b> the <Link href="https://aaai.org/authorkit27/">AAAI-27 Author Kit</Link>, anonymized, with double-blind review on OpenReview.</li>
          <li><b>Full papers:</b> up to 8 pages. <b>Short, demo, and position papers:</b> up to 4. References and appendices don't count.</li>
          <li><b>Non-archival:</b> you can still publish elsewhere.</li>
          <li><b>Best Student Paper Award</b> for master's and PhD students.</li>
        </ul>
      </Section>

      <Section id="sponsors" alt title="Sponsors">
        <div className={styles.sponsors}>
          <a className={styles.sponsor} href="https://www.salesforce.com/" target="_blank" rel="noopener noreferrer">
            <img src="/2027/salesforce.svg" alt="Salesforce" width="160" height="112" />
          </a>
        </div>
      </Section>

      <section id="contact" className={styles.section}>
        <div className={clsx(styles.wrap, styles.contact)}>
          <img src="/2027/wmac-logo.png" alt="" width="72" height="72" />
          <div>
            <h2 className={styles.h2}>Questions?</h2>
            <p>Contact the workshop chair Raphael Shu.</p>
          </div>
          <img className={styles.contactPhoto} src="/2027/raphael_shu.webp" alt="Raphael Shu" width="88" height="88" />
        </div>
      </section>

      <button type="button" className={clsx(styles.toTop, showTop && styles.show)} aria-label="Back to top"
        onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>↑</button>
    </div>
  );
}
