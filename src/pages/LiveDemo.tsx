import React, { useEffect, useRef, useState } from "react";

/*
  A small Trackora that plays by itself on the landing page.
  A pointer adds a task, ticks two off and hands out a laptop, and every number follows.
  It runs only while on screen, waits while the visitor holds the mouse over it,
  and shows a finished picture (no movement) when the visitor asked for less motion.
*/

type Task = { id: number; t: string; w: string; d: string; x: boolean; fresh?: boolean };
type Asset = { n: string; u: boolean };

const START_TASKS: Task[] = [
  { id: 1, t: "Fix login error on mobile", w: "Meera", d: "Overdue", x: false },
  { id: 2, t: "Review homepage copy", w: "Ravi", d: "Today", x: false },
  { id: 3, t: "Renew SSL certificate", w: "You", d: "Tomorrow", x: false },
  { id: 4, t: "Update pricing page", w: "Meera", d: "Today", x: false },
];
const START_ASSETS: Asset[] = [
  { n: "MacBook Pro · LT-014", u: false },
  { n: "iPhone 15 · PH-02", u: true },
  { n: "Dell monitor · MN-07", u: false },
];
const NEW_TASK = "Write release notes for v2.4";
const STEPS = [
  { h: "Give work to anyone", p: "Write the task, pick the person and the day. They see it straight away." },
  { h: "See progress as it happens", p: "Every finished task moves the project bar and your counts. No chasing for updates." },
  { h: "Catch what is late", p: "Overdue work turns red and shows in your count, so nothing slips by quietly." },
  { h: "Know who has what", p: "Hand a laptop, phone or any company asset to a person and see where every item is." },
];
const PLACEHOLDER = "Type a task";

function Stat({ label, value }: { label: string; value: number }) {
  const [shown, setShown] = useState(value);
  const [flash, setFlash] = useState(false);
  const cur = useRef(value);
  useEffect(() => {
    if (cur.current === value) return;
    const from = cur.current;
    const t0 = performance.now();
    let raf = 0;
    let off: ReturnType<typeof setTimeout> | undefined;
    setFlash(true);
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 500);
      cur.current = Math.round(from + (value - from) * p);
      setShown(cur.current);
      if (p < 1) raf = requestAnimationFrame(step);
      else off = setTimeout(() => setFlash(false), 350);
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); if (off) clearTimeout(off); };
  }, [value]);
  return (
    <div className={`dm-c ${flash ? "f" : ""}`}>
      <span>{label}</span>
      <b>{shown}</b>
    </div>
  );
}

export function LiveDemo() {
  const box = useRef<HTMLDivElement>(null);
  const inputEl = useRef<HTMLDivElement>(null);
  const addEl = useRef<HTMLDivElement>(null);
  const boxEls = useRef<Record<number, HTMLDivElement | null>>({});
  const assetEls = useRef<(HTMLSpanElement | null)[]>([]);
  const hold = useRef(false);

  const [tasks, setTasks] = useState<Task[]>(START_TASKS);
  const [assets, setAssets] = useState<Asset[]>(START_ASSETS);
  const [log, setLog] = useState<string[]>([]);
  const [typed, setTyped] = useState("");
  const [step, setStep] = useState(-1);
  const [cur, setCur] = useState<{ x: number; y: number } | null>(null);
  const [press, setPress] = useState("");
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      setTasks([
        { id: 5, t: NEW_TASK, w: "Meera", d: "Today", x: false },
        { ...START_TASKS[0], x: true },
        START_TASKS[1],
        START_TASKS[2],
        { ...START_TASKS[3], x: true },
      ]);
      setAssets([{ n: START_ASSETS[0].n, u: true }, START_ASSETS[1], START_ASSETS[2]]);
      setLog(["MacBook Pro · LT-014 given to Meera", "Meera finished \"Fix login error on mobile\"", "Meera finished \"Update pricing page\""]);
      return;
    }
    let dead = false;
    let visible = false;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.3 });
    if (box.current) io.observe(box.current);

    const sleep = async (ms: number) => {
      let left = ms;
      while (left > 0) {
        if (dead) throw new Error("stop");
        await new Promise((r) => setTimeout(r, 100));
        if (visible && !hold.current) left -= 100;
      }
    };
    const aim = async (el: HTMLElement | null) => {
      if (!el || !box.current) return;
      const b = box.current.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      setCur({ x: Math.round(r.left - b.left + Math.min(r.width - 8, 40)), y: Math.round(r.top - b.top + r.height / 2) });
      await sleep(900);
    };
    const tap = async (el: HTMLElement | null, key: string) => {
      await aim(el);
      setPress(key);
      await sleep(180);
      setPress("");
    };
    const say = (m: string) => setLog((l) => [m, ...l].slice(0, 3));

    (async () => {
      try {
        while (!dead) {
          setTasks(START_TASKS);
          setAssets(START_ASSETS);
          setLog([]);
          setTyped("");
          setStep(-1);
          setCur(null);
          await sleep(1200);

          setStep(0);
          await aim(inputEl.current);
          for (let i = 1; i <= NEW_TASK.length; i++) { setTyped(NEW_TASK.slice(0, i)); await sleep(55); }
          await sleep(300);
          await tap(addEl.current, "add");
          setTasks((t) => [{ id: 5, t: NEW_TASK, w: "Meera", d: "Today", x: false, fresh: true }, ...t]);
          setTyped("");
          say(`You gave "${NEW_TASK}" to Meera`);
          await sleep(1500);

          setStep(1);
          await tap(boxEls.current[4], "t4");
          setTasks((t) => t.map((k) => (k.id === 4 ? { ...k, x: true, fresh: false } : { ...k, fresh: false })));
          say('Meera finished "Update pricing page"');
          await sleep(1500);

          setStep(2);
          await tap(boxEls.current[1], "t1");
          setTasks((t) => t.map((k) => (k.id === 1 ? { ...k, x: true } : k)));
          say('Meera finished "Fix login error on mobile"');
          await sleep(1500);

          setStep(3);
          await tap(assetEls.current[0], "a0");
          setAssets((a) => a.map((s, i) => (i === 0 ? { ...s, u: true } : s)));
          say("MacBook Pro · LT-014 given to Meera");
          await sleep(3200);
        }
      } catch {
        /* the page was left; nothing to do */
      }
    })();

    return () => { dead = true; io.disconnect(); };
  }, []);

  const open = tasks.filter((k) => !k.x).length;
  const overdue = tasks.filter((k) => !k.x && k.d === "Overdue").length;
  const ticked = tasks.filter((k) => k.x).length;
  const done = 2 + ticked;
  const inUse = assets.filter((a) => a.u).length;
  const total = tasks.length + 8;
  const finished = 8 + ticked;

  return (
    <div className="dmw">
      <ol className="dm-ex">
        {STEPS.map((x, i) => (
          <li key={x.h} className={i === step ? "on" : ""} data-first={i === 0 && step < 0 ? "1" : undefined}>
            <span className="mono">{i + 1}</span>
            <div><b>{x.h}</b><p>{x.p}</p></div>
          </li>
        ))}
      </ol>
    <div
      className="dm"
      ref={box}
      role="img"
      aria-label="A small Trackora playing by itself: a task is added, two are finished, a laptop is handed out, and the counts change."
      onMouseEnter={() => { hold.current = true; setPaused(true); }}
      onMouseLeave={() => { hold.current = false; setPaused(false); }}
    >
      <div className="dm-bar"><i /><i /><i /><span className="mono">trackora, live</span>{paused && <em className="mono">paused</em>}</div>
      <div className="dm-st">
        <Stat label="Open tasks" value={open} />
        <Stat label="Done today" value={done} />
        <Stat label="Overdue" value={overdue} />
        <Stat label="Assets in use" value={inUse} />
      </div>
      <div className="dm-g">
        <div>
          <h4>Add a task</h4>
          <div className="dm-add">
            <div ref={inputEl} className={`dm-in ${typed ? "" : "ph"}`}>{typed || PLACEHOLDER}</div>
            <div ref={addEl} className={`dm-ab ${press === "add" ? "p" : ""}`}>Add task</div>
          </div>
          <div className="dm-list">
            {tasks.map((k) => (
              <div key={k.id} className={`dm-row k${k.id} ${k.x ? "x" : ""} ${k.fresh ? "new" : ""}`}>
                <div ref={(el) => { boxEls.current[k.id] = el; }} className={`dm-box ${press === `t${k.id}` ? "p" : ""}`}>{k.x ? "✓" : ""}</div>
                <div className="dm-t">{k.t}</div>
                <span className={`dm-tag ${k.d === "Overdue" && !k.x ? "od" : ""}`}>{k.w} · {k.d}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="dm-proj"><h4>Website relaunch</h4>
          <div className="dm-pr"><i style={{ width: `${Math.round((finished / total) * 100)}%` }} /></div>
          <p className="dm-pt">{finished} of {total} tasks done</p></div>
          <h4 className="dm-ah" style={{ marginTop: 16 }}>Company assets</h4>
          {assets.map((s, i) => (
            <div key={s.n} className="dm-as">
              <div className="dm-n">{s.n}</div>
              <span className={`dm-s ${s.u ? "u" : ""}`}>{s.u ? "With Meera" : "In stock"}</span>
              <span ref={(el) => { assetEls.current[i] = el; }} className={`dm-bt ${press === `a${i}` ? "p" : ""}`}>{s.u ? "Take back" : "Give to Meera"}</span>
            </div>
          ))}
          <div className="dm-act"><h4 style={{ marginTop: 16 }}>Activity</h4>
          {log.map((m) => <p key={m} className="dm-lg">{m}</p>)}</div>
        </div>
      </div>
      {cur && !still && (
        <div className={`dm-cur ${press ? "p" : ""}`} style={{ transform: `translate(${cur.x}px, ${cur.y}px)` }} aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 22 22"><path d="M3 2l14 7-6 2-2 6z" fill="#121212" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg>
        </div>
      )}
    </div>
    </div>
  );
}
