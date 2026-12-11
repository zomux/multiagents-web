import React, {useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import Head from '@docusaurus/Head';
import clsx from 'clsx';
import styles from './styles.module.css';
import people from './people.json';
import papers from './papers.json';

const OPENREVIEW = 'https://openreview.net/group?id=AAAI.org/2027/Workshop/WMAC';
const DEMO_FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSfoHAuv6psEZlBpTCQIXwheP4iQVBC9Z_FzYxemmRX5bIvXYQ/viewform';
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
  ['overview', 'Overview'],
  ['speakers', 'Speakers'],
  ['schedule', 'Schedule'],
  ['organizers', 'Organizers'],
  ['papers', 'Papers'],
  ['dates', 'Dates'],
  ['topics', 'Topics'],
  ['submit', 'Submit'],
  ['series', 'Past editions'],
  ['sponsors', 'Sponsors'],
];

const MILESTONES = [
  ['Submissions due', 'November 20, 2026 · 23:59 AoE', '2026-11-20T23:59:00-12:00'],
  ['Notifications', 'December 10, 2026', '2026-12-10T23:59:00-12:00'],
  ['Workshop begins', 'February 23, 2027', '2027-02-23T08:30:00-05:00'],
];

const TOPICS = [
  ['📏', 'Metrics & evaluation methodologies', 'New metrics for coordination quality, communication efficiency, specialization, and robustness in agent teams. Extending single-agent frameworks such as AgentBoard, and multi-agent arenas such as LLMArena, to measure collective behavior.'],
  ['🧪', 'Benchmarks, environments & simulations', 'Controlled environments where collective behavior can be studied reproducibly, including negotiation and social settings, and benchmarks that score collaboration and competition directly.'],
  ['∑', 'Foundations & theories', 'Formal definitions and scaling laws for collective intelligence, with connections to how it has been studied in biological and economic systems.'],
  ['🌳', 'Hierarchical & sub-agent architectures', 'Measurement questions specific to planner–executor and manager–worker structures, where performance is attributable to no single component.'],
  ['🤝', 'Human–agent collectives', 'Evaluation of mixed human–AI teams and collective decision making.'],
  ['🚀', 'Applications', 'Case studies from software engineering, scientific discovery, robotics, healthcare, and economics where collective performance was measured, successfully or not.'],
];

/* [start, title, minutes, kind, detail]. The detail is the speaker's name for a
   talk (Aaron Courville can only do mornings), the icon for a break, the paper ids
   for the 12-minute spotlights, and a short description otherwise. Talk order is a placeholder until it is decided. */
const SCHEDULE = [
  ['08:30', 'Opening remarks', 5, '', 'Organizers'],
  ['08:35', 'Invited talk 1', 45, 'talk', 'Aaron Courville'],
  ['09:20', 'Spotlight talks', 25, 'oral', ['OiOgjjXlJK', 'jKYIyfaiIg']],
  ['09:45', 'Coffee break', 20, 'brk', 'coffee'],
  ['10:05', 'Invited talk 2', 45, 'talk', 'Zhijing Jin'],
  ['10:50', 'Lightning talks', 40, 'oral', 'Eight 5-minute talks. Papers to be announced.'],
  ['11:30', 'Poster session', 60, 'poster', '20 posters.'],
  ['12:30', 'Lunch break', 90, 'brk', 'lunch'],
  ['14:00', 'Breakout discussions', 45, 'hl', 'Small groups around posted questions: what to measure, how to compare systems, how to evaluate human–agent teams. Each group reports back.'],
  ['14:45', 'Industry demo session', 45, 'hl', 'Live walkthroughs of deployed multi-agent systems, with questions mid-demo.'],
  ['15:30', 'Coffee break', 20, 'brk', 'coffee'],
  ['15:50', 'Invited talk 3', 45, 'talk', 'Joel Z. Leibo'],
  ['16:35', 'Invited talk 4', 45, 'talk', 'Bo An'],
  ['17:20', 'Panel discussion', 30, 'panel'],
  ['17:50', 'Awards & closing', 10, '', 'Organizers'],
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
          <p>{p.affiliation}</p>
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
  if (Array.isArray(detail)) {
    return (
      <>
        <h3>{name}</h3>
        <ol className={styles.timed}>
          {detail.map((id, i) => (
            <li key={id}>
              <time>{endTime(start, i * 12)}</time>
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

function Person({person, variant}) {
  const face = person.image
    ? <img src={`/2027/${person.image}.webp`} alt={person.name} loading="lazy" width="132" height="132" />
    : <div className={styles.initials} role="img" aria-label={person.name}>{initials(person.name)}</div>;
  const link = (el) => person.url
    ? <a href={person.url} target="_blank" rel="noopener noreferrer" className={styles.personLink} aria-label={`${person.name} homepage`}>{el}</a>
    : el;
  return (
    <article className={clsx(styles.person, styles.reveal)}>
      {link(face)}
      <h3>{link(person.name)}</h3>
      <p className={styles.aff}>{person.affiliation}{person.role && <> · {person.role}</>}</p>
      <p className={clsx(styles.bio, variant === 'speaker' && styles.bioCenter)}>{person.bio}</p>
    </article>
  );
}

export default function CFP2027() {
  const root = useRef(null);
  const [active, setActive] = useState('overview');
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

      <Section id="overview" kicker="Overview" title="The measurement gap">
        <div className={styles.twoCol}>
          <div className={styles.prose}>
            <p>Modern agent deployments rarely consist of a single model. A coding assistant delegates to sub-agents for retrieval, editing, and verification; research prototypes organize dozens of agents into societies that negotiate and trade; and most real systems keep humans in the loop. How well these pieces work together decides how well the system works.</p>
            <p>Our evaluation tools have not kept up. Standard benchmarks score one model on one task and say little about coordination overhead, specialization, communication efficiency, or whether adding another agent helps at all. Failure analyses of multi-agent systems point the same way: recurring problems in specification, coordination, and verification are not surfaced by task-level scores.</p>
            <p>The first two WMAC editions asked <em>how to make LLM-based agents collaborate</em>. In their discussion sessions, one question kept coming back and stayed open: <strong>how do we know a group of agents is actually working well together?</strong> This edition takes that question as its topic.</p>
          </div>
          <aside className={styles.questions}>
            <h3>Three questions we want to make progress on</h3>
            <ol>
              <li><span>1</span><p><b>What</b> is worth measuring in a multi-agent or sub-agent system, beyond end-task success?</p></li>
              <li><span>2</span><p><b>How</b> can it be measured reproducibly and comparably across systems?</p></li>
              <li><span>3</span><p><b>When</b> do collectives outperform individuals, and when do they merely add cost?</p></li>
            </ol>
          </aside>
        </div>
        <div className={styles.disciplines}>
          {['Machine learning', 'Multi-agent systems', 'Reinforcement learning', 'Economics', 'Cognitive science'].map(d => <span key={d}>{d}</span>)}
        </div>
        <div className={styles.newGrid}>
          <div className={styles.newItem}><span>New this year</span><h3>Measurement as the theme</h3><p>The first two editions asked how to make agents collaborate. This one asks how to tell whether they do.</p></div>
          <div className={styles.newItem}><span>New this year</span><h3>Breakout discussions</h3><p>Small groups around posted questions, added because past open-discussion sessions overflowed.</p></div>
          <div className={styles.newItem}><span>Returning</span><h3>Live industry demos &amp; panel</h3><p>Deployed multi-agent systems shown live, plus the panel that drew the liveliest exchanges in both prior editions.</p></div>
        </div>
      </Section>

      <Section id="speakers" alt kicker="Invited speakers & panelists"
        title={<>Invited participants <small className={styles.tag}>Tentative</small></>}
        sub={<><b>This list is tentative</b> and pending final confirmation of availability. Four will give invited talks. The rest join the panel and help moderate the breakout discussions. Talk assignments will be announced later.</>}>
        <div className={clsx(styles.people, styles.speakers)}>
          {people.speakers.map(p => <Person key={p.name} person={p} variant="speaker" />)}
        </div>
      </Section>

      <Section id="schedule" label="Schedule">
        <Agenda />
      </Section>

      <Section id="organizers" alt kicker="Team" title="Organizers" sub="Four of the five organizers ran previous WMAC editions. Shu chaired both, Geramifard and Marin co-organized both, and Zhang co-chaired 2026.">
        <div className={clsx(styles.people, styles.orgs)}>
          {people.organizers.map(p => <Person key={p.name} person={p} />)}
        </div>
      </Section>

      <Section id="papers" title="Accepted papers">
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

      <Section id="dates" alt title="Important dates">
        <div className={styles.dates}>
          {DATES.map(([d, label, done]) => (
            <div key={d} className={clsx(styles.date, done && styles.done)}><b>{d}</b><span>{label}</span></div>
          ))}
        </div>
      </Section>

      <Section id="topics" kicker="Call for papers" title="Topics of interest" sub="Submissions on the following topics are welcome, but not limited to them.">
        <div className={styles.cards}>
          {TOPICS.map(([ico, h, p]) => (
            <article key={h} className={clsx(styles.card, styles.reveal)}><div className={styles.ico}>{ico}</div><h3>{h}</h3><p>{p}</p></article>
          ))}
        </div>
      </Section>

      <Section id="submit" alt kicker="Submission" title="Submission guidelines">
        <div className={styles.twoCol}>
          <div className={styles.tracks}>
            <div className={styles.track}><h3>Full papers</h3><p className={styles.big}>up to 8 pages</p><p>Original research on measuring collective intelligence in agentic systems.</p></div>
            <div className={styles.track}><h3>Short, demo &amp; position papers</h3><p className={styles.big}>up to 4 pages</p><p>Early results, system demos, case studies, and position statements.</p></div>
            <p className={styles.note}>Page counts exclude references and appendices. All papers use the AAAI-27 format.</p>
          </div>
          <ul className={styles.checks}>
            <li><b>Format: AAAI-27.</b> Use the official <Link href="https://aaai.org/authorkit27/">AAAI-27 Author Kit</Link>, anonymized for review.</li>
            <li><b>Page limits cover the main text only.</b> References and appendices do not count and are unlimited. Reviewers are not required to read the appendix, so the main paper should stand on its own.</li>
            <li><b>Non-archival.</b> Presenting here does not prevent publishing elsewhere.</li>
            <li><b>Double-blind review</b> on OpenReview, with three reviews per paper.</li>
            <li><b>Best Student Paper Award</b> for master's and PhD students.</li>
            <li>Expected: 40–50 submissions, roughly 15–20 accepted. Three oral talks, the rest posters, each with a short lightning pitch.</li>
            <li><b>Industry demos.</b> Teams with deployed multi-agent systems can <Link href={DEMO_FORM}>apply for a live demo slot</Link> by November 30. Presenters must attend in person and should prepare a recorded fallback.</li>
          </ul>
        </div>
        <div className={clsx(styles.cta, styles.center)}>
          <Link className={clsx(styles.btn, styles.primary)} href={OPENREVIEW}>Submit your paper on OpenReview <span aria-hidden="true">↗</span></Link>
          <Link className={styles.btn} href={DEMO_FORM}>Apply for an industry demo <span aria-hidden="true">↗</span></Link>
        </div>
      </Section>

      <Section id="series" kicker="The series" title="Third edition of WMAC" sub="The Workshop on Multi-Agent Collaboration at AAAI has drawn a growing community since 2025.">
        <div className={styles.editions}>
          <Link className={clsx(styles.ed, styles.reveal)} to="/2025-agenda/"><span>AAAI-25 · Workshop · Philadelphia</span><h3>WMAC 2025</h3><div className={styles.nums}><p><b>33</b>submissions</p><p><b>178</b>registered</p></div></Link>
          <Link className={clsx(styles.ed, styles.reveal)} to="/2026/"><span>AAAI-26 · Bridge Program · Singapore</span><h3>WMAC 2026</h3><div className={styles.nums}><p><b>42</b>submissions</p><p><b>360</b>registered</p></div></Link>
          <div className={clsx(styles.ed, styles.now, styles.reveal)}><span>AAAI-27 · Workshop · Montréal</span><h3>WMAC 2027</h3><div className={styles.nums}><p><b>124</b>submissions</p><p><b>&nbsp;</b>registered</p></div></div>
        </div>
      </Section>

      <Section id="sponsors" alt kicker="Support" title="Sponsors" sub="We thank our sponsors for supporting WMAC 2027.">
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
