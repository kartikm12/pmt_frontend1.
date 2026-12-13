import React, { useEffect, useRef, useState } from "react";
import { LiveDemo } from "./LiveDemo";
import { Link } from "react-router-dom";
import dashboardImg from "@/assets/landing/dashboard.webp";
import boardImg from "@/assets/landing/board.webp";
import calendarImg from "@/assets/landing/calendar.webp";
import reportsImg from "@/assets/landing/reports.webp";
import "./landing.css";

// The page a signed-out visitor sees at "/". All styles live in landing.css under the .lp class.

const MARQUEE = ["Tasks", "Projects", "Rules", "Calendar", "Reports", "Assets", "Done"];

const FEATURES = [
  ["Tasks", "Checklists, comments and files on every task. Repeating tasks create themselves. You see what is late."],
  ["Project boards", "A board for every project with your own columns. Move a card and everyone sees it at once."],
  ["Rules", "Let the board do the routine steps: when a card lands in Review, assign the manager. No reminders needed."],
  ["Calendar & timeline", "Every deadline on one calendar, and a timeline to see how a project stretches and what slips."],
  ["Reports", "Who finished what, what is late, and a leaderboard so good work gets seen."],
  ["Company assets", "Laptops and phones with QR labels. Scan one to see who has it and where it has been."],
];

const STORY: [string, string][] = [
  ["Created", "Meera adds 'Client proposal', sets the due date and puts it on the Website relaunch board."],
  ["Assigned", "Karan gets a message. He adds a checklist: draft, pricing, review. The task page shows who is doing what."],
  ["Talked about", "Comments and files stay on the task. No more digging through chats to find the latest version."],
  ["Moved by a rule", "Karan drags it to Review. A rule assigns Meera and notifies her. Nobody had to remember."],
  ["Done, and counted", "It lands in Done, the project bar moves, and it shows up in this week's report and the leaderboard."],
];

// Real pictures of the running app (not drawings), so visitors see exactly what they get
const SCREENS = [
  { name: "Dashboard", img: dashboardImg, text: "Every project, every deadline, and what needs attention, the moment you sign in." },
  { name: "Board", img: boardImg, text: "Cards by column, who is on each, when it is due. Drag to move; rules do the routine steps." },
  { name: "Calendar", img: calendarImg, text: "All deadlines on one calendar, so nothing arrives as a surprise." },
  { name: "Reports", img: reportsImg, text: "Project health, who is finishing what, and where work is piling up." },
];

const COLUMNS = ["To do", "Doing", "Done"];
const START_CARDS: { title: string; who: string; col: number }[] = [
  { title: "Order 5 new laptops", who: "Meera", col: 0 },
  { title: "Hand laptop to Asha", who: "Ravi", col: 0 },
  { title: "Client proposal", who: "Karan", col: 1 },
  { title: "Fix iPhone screen", who: "Service centre", col: 1 },
  { title: "Renew office licences", who: "Asha", col: 2 },
];

const ROLES: { name: string; text: string; can: [string, boolean][] }[] = [
  { name: "Manager", text: "Runs the whole thing. Adds people, assets and projects, and can see everything.", can: [["Add and edit assets", true], ["Hand over and take back assets", true], ["Create projects and tasks", true], ["See every report", true]] },
  { name: "Contributor", text: "Does the work. Updates their own tasks and sees the projects they are in.", can: [["Add and edit assets", false], ["Hand over and take back assets", false], ["Update their own tasks", true], ["See projects they are in", true]] },
  { name: "Viewer", text: "Can look, cannot change. Good for clients and auditors.", can: [["Add and edit assets", false], ["Create projects and tasks", false], ["See the board", true], ["See reports shared with them", true]] },
];

const ARROWS = (
  <>
    <path d="M30 31L47 50L30 69" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" opacity=".6" />
    <path d="M52 24L74 50L52 76" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
  </>
);

function go(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

// Three tags in the hero that can be grabbed, thrown, and bounce off the walls
type Tag = { x: number; y: number; r: number; vx: number; vy: number; drag: boolean };
const TAGS = [
  { kind: "Project", title: "Website relaunch", label: "Done", value: "12 of 18 tasks", x: 10, y: 20, r: -5 },
  { kind: "Task · Due today", title: "Client proposal", label: "Owner", value: "Meera", pill: "late", x: 120, y: 165, r: 4 },
  { kind: "Repeats weekly", title: "Weekly stock check", label: "Next", value: "Mon 9:00", pill: "dark", x: 20, y: 310, r: -2 },
];

export function Landing() {
  const root = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bigRef = useRef<SVGSVGElement>(null);
  const storyRef = useRef<HTMLElement>(null);
  const tagEls = useRef<(HTMLDivElement | null)[]>([]);
  const [stop, setStop] = useState(0);
  const [swap, setSwap] = useState(false);
  const [progress, setProgress] = useState(0);
  const [cards, setCards] = useState(START_CARDS);
  const [popped, setPopped] = useState(-1);
  const [over, setOver] = useState(-1);
  const dragging = useRef(-1);
  const [role, setRole] = useState(0);
  const [screen, setScreen] = useState(0);

  // The landing page's own fonts load only when it opens, so the signed-in app never waits for them
  useEffect(() => {
    if (document.getElementById("lp-fonts")) return;
    const link = document.createElement("link");
    link.id = "lp-fonts";
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,500..900&family=JetBrains+Mono:wght@500;700&display=swap";
    document.head.appendChild(link);
  }, []);

  // Own the page title and description while this page is showing
  useEffect(() => {
    const previous = document.title;
    document.title = "Trackora | Know where everything is";
    let meta = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
    const created = !meta;
    if (!meta) { meta = document.createElement("meta"); meta.name = "description"; document.head.appendChild(meta); }
    const oldDescription = meta.content;
    meta.content = "Trackora keeps your tasks, project boards, rules, calendar, reports and company assets on one clear line. An eye on everything.";
    return () => { document.title = previous; if (created) meta?.remove(); else if (meta) meta.content = oldDescription; };
  }, []);

  // Hero: the big arrows drift with the mouse, and the tags are throwable
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const big = bigRef.current;
      if (!big) return;
      const x = (e.clientX / innerWidth - 0.5) * 40;
      const y = (e.clientY / innerHeight - 0.5) * 30;
      big.style.transform = `translate(${x}px, calc(-50% + ${y}px))`;
    };
    addEventListener("pointermove", onMove);

    const stage = stageRef.current!;
    const state: Tag[] = TAGS.map((t) => ({ x: t.x, y: t.y, r: t.r, vx: 0, vy: 0, drag: false }));
    let z = 5;
    const paint = (i: number) => {
      const el = tagEls.current[i];
      if (el) el.style.transform = `translate(${state[i].x}px, ${state[i].y}px) rotate(${state[i].r}deg)`;
    };
    const cleanups: (() => void)[] = [];
    state.forEach((s, i) => {
      const el = tagEls.current[i]!;
      let lx = 0, ly = 0, lt = 0;
      paint(i);
      const down = (e: PointerEvent) => { s.drag = true; el.setPointerCapture(e.pointerId); el.style.zIndex = String(++z); lx = e.clientX; ly = e.clientY; lt = performance.now(); s.vx = s.vy = 0; };
      const move = (e: PointerEvent) => {
        if (!s.drag) return;
        const now = performance.now(), dt = Math.max(1, now - lt);
        s.vx = ((e.clientX - lx) / dt) * 16; s.vy = ((e.clientY - ly) / dt) * 16;
        s.x += e.clientX - lx; s.y += e.clientY - ly; lx = e.clientX; ly = e.clientY; lt = now;
        s.r += s.vx * 0.04; paint(i);
      };
      const up = () => { s.drag = false; };
      el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
      cleanups.push(() => { el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); });
    });
    let raf = 0;
    const tick = () => {
      state.forEach((s, i) => {
        const el = tagEls.current[i];
        if (!el) return;
        if (!s.drag) { s.x += s.vx; s.y += s.vy; s.vx *= 0.94; s.vy *= 0.94; s.r *= 0.985; }
        const w = stage.clientWidth - el.offsetWidth, h = stage.clientHeight - el.offsetHeight;
        if (s.x < 0) { s.x = 0; s.vx = Math.abs(s.vx) * 0.6; }
        if (s.x > w) { s.x = Math.max(0, w); s.vx = -Math.abs(s.vx) * 0.6; }
        if (s.y < 0) { s.y = 0; s.vy = Math.abs(s.vy) * 0.6; }
        if (s.y > h) { s.y = Math.max(0, h); s.vy = -Math.abs(s.vy) * 0.6; }
        paint(i);
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); cleanups.forEach((c) => c()); };
  }, []);

  // Sections fade up as they come into view
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15 });
    root.current?.querySelectorAll(".rev").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // The pinned story: scrolling walks the task through its five stops
  useEffect(() => {
    let current = 0;
    let timer: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      const el = storyRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (el.offsetHeight - innerHeight)));
      setProgress(p);
      const next = Math.min(STORY.length - 1, Math.floor(p * STORY.length));
      if (next !== current) {
        current = next;
        setSwap(true);
        clearTimeout(timer);
        timer = setTimeout(() => { setStop(next); setSwap(false); }, 180);
      }
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => { removeEventListener("scroll", onScroll); clearTimeout(timer); };
  }, []);

  const moveCard = (i: number, col: number) => {
    setCards((c) => c.map((x, k) => (k === i ? { ...x, col } : x)));
    setPopped(i);
    setTimeout(() => setPopped(-1), 600);
  };

  const r = ROLES[role];
  const done = cards.filter((c) => c.col === 2).length;

  return (
    <div className="lp" ref={root}>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
        <defs>
          <symbol id="lp-mk" viewBox="0 0 100 100"><rect width="100" height="100" rx="26" fill="#fff" /><g style={{ color: "#f2470f" }}>{ARROWS}</g></symbol>
          <symbol id="lp-ck" viewBox="0 0 24 24"><path d="M4 12l5 5L20 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></symbol>
          <symbol id="lp-xx" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></symbol>
        </defs>
      </svg>

      <header className="hero" id="top">
        <nav>
          <a className="brand" href="#top" onClick={(e) => { e.preventDefault(); go("top"); }}><svg><use href="#lp-mk" /></svg>Trackora</a>
          <div className="links">
            <a href="#three" onClick={(e) => { e.preventDefault(); go("three"); }}>What it does</a>
            <a href="#story" onClick={(e) => { e.preventDefault(); go("story"); }}>A task's day</a>
            <a href="#real" onClick={(e) => { e.preventDefault(); go("real"); }}>The app</a>
            <a href="#try" onClick={(e) => { e.preventDefault(); go("try"); }}>Try it</a>
            <a href="#roles" onClick={(e) => { e.preventDefault(); go("roles"); }}>Who sees what</a>
          </div>
          <Link className="btn w" to="/login">Sign in</Link>
        </nav>
        <svg className="big" ref={bigRef} viewBox="0 0 100 100" style={{ color: "#fff" }} aria-hidden>{ARROWS}</svg>
        <div className="wrap">
          <div>
            <p className="mono" style={{ marginBottom: 20, opacity: 0.85 }}>An eye on everything</p>
            <h1>Know where everything is.</h1>
            <p className="sub">Tasks, projects and every laptop and phone you own, moving forward on one clear line.</p>
            <div className="cta">
              <Link className="btn" to="/login">Sign in &rarr;</Link>
              <a className="btn w" href="#try" onClick={(e) => { e.preventDefault(); go("try"); }}>Try the board</a>
            </div>
          </div>
          <div className="stage" ref={stageRef}>
            {TAGS.map((t, i) => (
              <div className="tag" key={t.title} ref={(el) => { tagEls.current[i] = el; }}>
                <span className="mono k">{t.kind}</span>
                <b>{t.title}</b>
                <div className="row"><span>{t.label}</span><span>{t.value} {t.pill === "late" && <i className="pill l">late</i>}{t.pill === "dark" && <i className="pill">repeats</i>}</span></div>
              </div>
            ))}
            <span className="hint mono" style={{ opacity: 0.8 }}>Grab and throw the tags</span>
          </div>
        </div>
      </header>

      <div className="strip" aria-hidden>
        <div>{Array.from({ length: 4 }, (_, k) => MARQUEE.map((w) => <React.Fragment key={`${k}${w}`}>{w}<em>&rsaquo;&rsaquo;</em></React.Fragment>))}</div>
      </div>

      <section className="pad" id="demo">
        <div className="wrap">
          <p className="mono" style={{ color: "var(--o)", marginBottom: 18 }}>How it works</p>
          <h2 className="rev">Tasks, projects and assets in one place.</h2>
          <LiveDemo />
        </div>
      </section>

      <section className="pad" id="three">
        <div className="wrap">
          <p className="mono" style={{ color: "var(--o)", marginBottom: 18 }}>What it does</p>
          <h2 className="rev">Run the work. Not chase it.</h2>
          <div className="three">
            {FEATURES.map(([title, text], i) => (
              <div className="card3 rev" key={title}>
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
                <div><h3>{title}</h3><p>{text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="story" id="story" ref={storyRef}>
        <div className="pin">
          <div className="wrap">
            <p className="mono" style={{ color: "var(--o)" }}>One task's day · keep scrolling</p>
            <div className="chev">
              {STORY.map((s, i) => (
                <svg key={s[0]} viewBox="25 12 50 76" className={i <= stop ? "on" : ""}><path d="M34 20L64 50L34 80" /></svg>
              ))}
            </div>
            <div className="say">
              <div className={`no fade ${swap ? "out" : ""}`}>{stop + 1}</div>
              <div className={`fade ${swap ? "out" : ""}`}>
                <h3>{STORY[stop][0]}</h3>
                <p>{STORY[stop][1]}</p>
              </div>
            </div>
            <div className="bar"><i style={{ width: `${progress * 100}%` }} /></div>
          </div>
        </div>
      </section>

      <section className="pad shots" id="real">
        <div className="wrap">
          <p className="mono" style={{ color: "var(--o)", marginBottom: 18 }}>The app</p>
          <h2 className="rev">See what you get.</h2>
          <div className="seg shotseg" role="tablist">
            {SCREENS.map((x, i) => (
              <button key={x.name} role="tab" aria-selected={i === screen} className={i === screen ? "on" : ""} onClick={() => setScreen(i)}>{x.name}</button>
            ))}
          </div>
          <div className="frame rev">
            <div className="frame-bar"><i /><i /><i /><span className="mono">trackora</span></div>
            <div className="frame-img">
              {SCREENS.map((x, i) => (
                <img key={x.name} src={x.img} alt={`${x.name} screen of Trackora`} loading="lazy" className={i === screen ? "on" : ""} />
              ))}
            </div>
          </div>
          <p className="shot-text">{SCREENS[screen].text}</p>
        </div>
      </section>

      <section className="pad" id="try">
        <div className="wrap">
          <p className="mono" style={{ color: "var(--o)", marginBottom: 18 }}>Try it</p>
          <h2 className="rev">Move a card. Feel it.</h2>
          <div className="cols">
            {COLUMNS.map((name, c) => (
              <div
                key={name}
                className={`col ${c === 2 ? "done" : ""} ${over === c ? "over" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setOver(c); }}
                onDragLeave={() => setOver(-1)}
                onDrop={(e) => { e.preventDefault(); setOver(-1); if (dragging.current >= 0) moveCard(dragging.current, c); dragging.current = -1; }}
              >
                <h4 className="mono"><span>{name}</span><b>{cards.filter((x) => x.col === c).length}</b></h4>
                {cards.map((x, i) => x.col === c && (
                  <div
                    key={x.title}
                    className={`item ${popped === i ? "pop" : ""}`}
                    draggable
                    onDragStart={(e) => { dragging.current = i; e.dataTransfer.setData("text", "x"); }}
                    onDragEnd={() => { dragging.current = -1; setOver(-1); }}
                    onClick={() => moveCard(i, (x.col + 1) % 3)}
                  >
                    {x.title}<small>{x.who}</small>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <p className="tally mono">Done today: <b>{done}</b> of {cards.length} &nbsp;·&nbsp; drag a card, or tap it to push it forward</p>
        </div>
      </section>

      <section className="pad roles" id="roles">
        <div className="wrap">
          <p className="mono" style={{ opacity: 0.85, marginBottom: 18 }}>Who sees what</p>
          <h2>Everyone sees just what they should.</h2>
          <div className="seg" role="tablist">
            {ROLES.map((x, i) => (
              <button key={x.name} role="tab" aria-selected={i === role} className={i === role ? "on" : ""} onClick={() => setRole(i)}>{x.name}</button>
            ))}
          </div>
          <div className="rolebox">
            <div><div className="big">{r.name}</div><p>{r.text}</p></div>
            <ul>
              {r.can.map(([t, yes]) => (
                <li key={t} className={yes ? "" : "no"}><svg aria-hidden><use href={yes ? "#lp-ck" : "#lp-xx"} /></svg>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="end">
        <div className="wrap">
          <h2>An eye on everything.</h2>
          <p className="end-sub">Tasks, projects and company assets, in one place your whole team can read at a glance.</p>
          <Link className="btn w" to="/login">Sign in to Trackora &rarr;</Link>
        </div>
      </section>

      <footer className="foot">
        <div className="wrap foot-in">
          <div className="foot-brand">
            <a className="brand" href="#top" onClick={(e) => { e.preventDefault(); go("top"); }}><svg><use href="#lp-mk" /></svg>Trackora</a>
            <p>An eye on everything.</p>
          </div>
          <div className="foot-links" role="navigation" aria-label="Footer">
            <div>
              <h5 className="mono">Product</h5>
              <a href="#three" onClick={(e) => { e.preventDefault(); go("three"); }}>What it does</a>
              <a href="#demo" onClick={(e) => { e.preventDefault(); go("demo"); }}>How it works</a>
              <a href="#real" onClick={(e) => { e.preventDefault(); go("real"); }}>The app</a>
              <a href="#roles" onClick={(e) => { e.preventDefault(); go("roles"); }}>Who sees what</a>
            </div>
            <div>
              <h5 className="mono">Get started</h5>
              <Link to="/login">Sign in</Link>
              <a href="#try" onClick={(e) => { e.preventDefault(); go("try"); }}>Try the board</a>
            </div>
          </div>
        </div>
        <div className="wrap foot-copy mono">&copy; 2026 Trackora &middot; All rights reserved</div>
      </footer>
    </div>
  );
}
