import { useState, useEffect, useRef } from "react";

const DAYS = ["MON","TUE","WED","THU","FRI","SAT","SUN"];
const DAY_NAMES = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const TODAY_IDX = [6,0,1,2,3,4,5][new Date().getDay()];

const SCHEDULE = {
  MON: { focus:"CHEST + TRICEPS", type:"Push", color:"#D4A843", exercises:[
    {id:"m1",name:"Incline Dumbbell Press",sets:"4×12",rest:"60s",tip:"Control negative. No back arch.",muscle:"Upper chest"},
    {id:"m2",name:"Cable Flyes",sets:"3×15",rest:"45s",tip:"Squeeze hard at center. Feel the stretch.",muscle:"Mid chest"},
    {id:"m3",name:"Slow Push-Ups",sets:"3×20",rest:"45s",tip:"3 sec down, pause, push. No momentum.",muscle:"Chest activation"},
    {id:"m4",name:"Tricep Rope Pushdown",sets:"4×15",rest:"45s",tip:"Elbows pinned. Full extension.",muscle:"Triceps"},
    {id:"m5",name:"Overhead Tricep Extension",sets:"3×12",rest:"45s",tip:"Stretch at top. Light weight, feel it.",muscle:"Long head tricep"},
  ]},
  TUE: { focus:"BACK + BICEPS", type:"Pull", color:"#4A9ECC", exercises:[
    {id:"t1",name:"Pull-Ups / Assisted",sets:"4×10",rest:"90s",tip:"Full hang at bottom. Chest to bar at top.",muscle:"Lats width"},
    {id:"t2",name:"Seated Cable Row",sets:"4×12",rest:"60s",tip:"Pull elbows behind. Squeeze shoulder blades.",muscle:"Mid back"},
    {id:"t3",name:"Face Pulls",sets:"3×20",rest:"45s",tip:"Pull to face, not neck. External rotation.",muscle:"Rear delts"},
    {id:"t4",name:"Alternating Dumbbell Curl",sets:"3×12",rest:"45s",tip:"Supinate at top. Slow negative.",muscle:"Biceps peak"},
    {id:"t5",name:"Hammer Curl",sets:"3×12",rest:"45s",tip:"Neutral grip. Don't swing.",muscle:"Arm width"},
  ]},
  WED: { focus:"LEGS", type:"Legs", color:"#CC4A4A", exercises:[
    {id:"w1",name:"Goblet Squat",sets:"4×15",rest:"60s",tip:"Knees out, chest up, deep squat.",muscle:"Quads + glutes"},
    {id:"w2",name:"Romanian Deadlift",sets:"4×12",rest:"60s",tip:"Hinge, don't squat. Feel hamstring stretch.",muscle:"Hamstrings"},
    {id:"w3",name:"Leg Press (high + wide)",sets:"3×15",rest:"60s",tip:"Don't lock knees. Control negative.",muscle:"Full legs"},
    {id:"w4",name:"Leg Curl Machine",sets:"3×15",rest:"45s",tip:"Point toes down. Full range.",muscle:"Hamstring isolation"},
    {id:"w5",name:"Standing Calf Raises",sets:"4×20",rest:"30s",tip:"Slow up, pause at top, slow down.",muscle:"Calves"},
  ]},
  THU: { focus:"SHOULDERS + ABS", type:"Shoulders", color:"#8E4ACC", exercises:[
    {id:"th1",name:"Lateral Raises",sets:"4×15",rest:"45s",tip:"Lead with elbows. Slight forward tilt.",muscle:"Side delts"},
    {id:"th2",name:"Dumbbell Shoulder Press",sets:"3×12",rest:"60s",tip:"Don't lock out top. Keep tension.",muscle:"Front + side delts"},
    {id:"th3",name:"Cable Front Raises",sets:"3×12",rest:"45s",tip:"Stop at eye level. Slow negative.",muscle:"Front delts"},
    {id:"th4",name:"Plank Hold",sets:"3×60s",rest:"30s",tip:"Squeeze glutes + abs. Hips level.",muscle:"Core stability"},
    {id:"th5",name:"Hanging Leg Raises",sets:"3×15",rest:"45s",tip:"Curl pelvis up. Slow descent.",muscle:"Lower abs"},
  ]},
  FRI: { focus:"FULL BODY PUMP", type:"Full", color:"#4ACC7A", exercises:[
    {id:"f1",name:"Dips (bodyweight)",sets:"4×12",rest:"60s",tip:"Lean forward for chest. Upright for triceps.",muscle:"Chest + triceps"},
    {id:"f2",name:"T-Bar Row",sets:"4×12",rest:"60s",tip:"Pull elbows back wide. Full contraction.",muscle:"Back thickness"},
    {id:"f3",name:"Arnold Press",sets:"3×12",rest:"60s",tip:"Rotate through full range. Slow.",muscle:"Full deltoid"},
    {id:"f4",name:"Bulgarian Split Squat",sets:"3×10ea",rest:"60s",tip:"Front foot out. Knee doesn't pass toes.",muscle:"Glutes + quads"},
    {id:"f5",name:"Cable Crunches",sets:"3×20",rest:"30s",tip:"Crunch with abs not elbows. Hold 1s.",muscle:"Upper abs"},
  ]},
  SAT: { focus:"CARDIO + CORE", type:"Cardio", color:"#CC7A4A", exercises:[
    {id:"s1",name:"Jump Rope HIIT",sets:"10×40s on/20s off",rest:"—",tip:"Stay on balls of feet. Low bounce.",muscle:"Fat burn + calves"},
    {id:"s2",name:"Mountain Climbers",sets:"3×30s",rest:"20s",tip:"Hips level. Drive knees fast.",muscle:"Core + cardio"},
    {id:"s3",name:"Bicycle Crunches",sets:"3×20ea",rest:"30s",tip:"Slow rotation. Elbow to opposite knee.",muscle:"Obliques"},
    {id:"s4",name:"Dead Bug",sets:"3×10ea",rest:"30s",tip:"Back flat. Breathe out as you extend.",muscle:"Deep core"},
    {id:"s5",name:"Box Jumps",sets:"3×12",rest:"45s",tip:"Land softly. Step down, don't jump.",muscle:"Explosive power"},
  ]},
  SUN: { focus:"REST + RECOVERY", type:"Rest", color:"#7A9AAA", exercises:[
    {id:"su1",name:"Light Walk",sets:"20-30 min",rest:"—",tip:"Active recovery. Keeps blood flowing.",muscle:"Full body circulation"},
    {id:"su2",name:"Hip Flexor Stretch",sets:"2×60s ea",rest:"—",tip:"Lunge position. Tuck pelvis under.",muscle:"Hip flexors"},
    {id:"su3",name:"Chest + Shoulder Stretch",sets:"2×45s",rest:"—",tip:"Doorway stretch. Arms at 90°.",muscle:"Chest + anterior delts"},
    {id:"su4",name:"Foam Roll",sets:"10 rolls/area",rest:"—",tip:"Slow. Pause on tender spots 5-10s.",muscle:"Fascia release"},
    {id:"su5",name:"Box Breathing",sets:"10 min",rest:"—",tip:"4 in, 4 hold, 4 out. Lowers cortisol.",muscle:"Mental recovery"},
  ]},
};

const MOTIVATIONS = [
  "Every rep is a vote for the body you're becoming.",
  "Ribbed isn't built in a day — it's built in a thousand small choices.",
  "Discipline is choosing the hard thing when the easy thing is right there.",
  "Your future self is watching. Make him proud.",
  "The muscle doesn't grow when you lift — it grows when you rest. Both matter.",
  "You don't need motivation. You need habits. Show up anyway.",
  "At 70kg you have the frame. Now you sculpt the detail.",
  "Soreness is just weakness leaving the body. Embrace it.",
  "The gym doesn't care about your mood. It rewards your presence.",
  "Cut the fat, keep the muscle. Every workout is a chisel stroke.",
];

function load(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
function save(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }

export default function GymApp() {
  const [tab, setTab] = useState("today");
  const [activeDay, setActiveDay] = useState(DAYS[TODAY_IDX]);
  const [checked, setChecked] = useState(() => load("gym_checked2", {}));
  const [missed, setMissed] = useState(() => load("gym_missed2", {}));
  const [profile, setProfile] = useState(() => load("gym_profile", { name: "", wa: "" }));
  const [editProfile, setEditProfile] = useState(false);
  const [tmpName, setTmpName] = useState("");
  const [tmpWa, setTmpWa] = useState("");
  const [sentToday, setSentToday] = useState(false);
  const [motivation] = useState(() => MOTIVATIONS[Math.floor(Math.random() * MOTIVATIONS.length)]);
  const chartRef = useRef(null);
  const pieRef = useRef(null);

  const setCheckedSaved = v => { setChecked(v); save("gym_checked2", v); };
  const setMissedSaved = v => { setMissed(v); save("gym_missed2", v); };

  const toggleDone = (day, id) => {
    const k = `${day}_${id}`;
    const nv = { ...checked, [k]: !checked[k] };
    setCheckedSaved(nv);
    if (nv[k]) { const nm = { ...missed }; delete nm[k]; setMissedSaved(nm); }
  };

  const toggleMissed = (day, id) => {
    const k = `${day}_${id}`;
    if (checked[k]) return;
    setMissedSaved({ ...missed, [k]: !missed[k] });
  };

  const getStats = (d) => {
    const exs = SCHEDULE[d].exercises;
    const done = exs.filter(e => checked[`${d}_${e.id}`]).length;
    return { total: exs.length, done, pct: Math.round((done / exs.length) * 100) };
  };

  const weeklyStats = DAYS.map(d => getStats(d));
  const totalDone = weeklyStats.reduce((a, s) => a + s.done, 0);
  const totalEx = weeklyStats.reduce((a, s) => a + s.total, 0);
  const weekPct = Math.round((totalDone / totalEx) * 100);

  const allMissed = [];
  DAYS.forEach(d => {
    SCHEDULE[d].exercises.forEach(e => {
      if (missed[`${d}_${e.id}`] && !checked[`${d}_${e.id}`]) allMissed.push({ day: d, ex: e });
    });
  });

  const buildSummary = () => {
    const day = SCHEDULE[activeDay];
    const stats = getStats(activeDay);
    const doneList = day.exercises.filter(e => checked[`${activeDay}_${e.id}`]).map(e => `  ✅ ${e.name}`).join("\n");
    const missedList = day.exercises.filter(e => missed[`${activeDay}_${e.id}`] && !checked[`${activeDay}_${e.id}`]).map(e => `  ❌ ${e.name}`).join("\n");
    const pendingList = day.exercises.filter(e => !checked[`${activeDay}_${e.id}`] && !missed[`${activeDay}_${e.id}`]).map(e => `  ⏳ ${e.name}`).join("\n");
    const name = profile.name || "Athlete";
    const isComplete = stats.pct === 100;
    const header = isComplete ? `🏆 *WORKOUT COMPLETE — ${name.toUpperCase()}!*` : `🏋️ *GYM LOG — ${name}*`;
    const trophy = isComplete ? `\n💥 FULL SESSION CRUSHED. RIBBED BODY INCOMING.\n` : "";
    return encodeURIComponent(
`${header}
📅 ${DAY_NAMES[DAYS.indexOf(activeDay)]} | ${day.focus}
Progress: ${stats.done}/${stats.total} (${stats.pct}%)
${trophy}
${doneList ? `*Completed:*\n${doneList}` : ""}${missedList ? `\n\n*Missed:*\n${missedList}` : ""}${pendingList ? `\n\n*Pending:*\n${pendingList}` : ""}

💪 Weekly: ${weekPct}% complete
_GymTracker — 70kg → Ribbed_`
    );
  };

  const openWhatsApp = () => {
    const num = profile.wa.replace(/[^0-9]/g, "");
    if (!num) { alert("Set your WhatsApp number in Profile first!"); return; }
    window.open(`https://wa.me/${num}?text=${buildSummary()}`, "_blank");
    setSentToday(true);
  };

  useEffect(() => {
    if (tab !== "progress") return;
    const timer = setTimeout(() => {
      if (chartRef.current) {
        const canvas = chartRef.current;
        const dpr = window.devicePixelRatio || 1;
        const w = canvas.offsetWidth || 320;
        const h = 180;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        canvas.style.width = "100%";
        canvas.style.height = h + "px";
        const ctx = canvas.getContext("2d");
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, w, h);
        const barW = (w - 40) / DAYS.length;
        DAYS.forEach((d, i) => {
          const s = getStats(d);
          const barH = (s.pct / 100) * (h - 40);
          const x = 20 + i * barW + barW * 0.1;
          const bw = barW * 0.8;
          const y = h - 30 - barH;
          ctx.fillStyle = d === activeDay ? SCHEDULE[d].color : "#2A2A2A";
          ctx.fillRect(x, y, bw, barH);
          if (s.pct > 0) {
            ctx.fillStyle = d === activeDay ? SCHEDULE[d].color : "#666";
            ctx.font = "bold 9px monospace";
            ctx.textAlign = "center";
            ctx.fillText(s.pct + "%", x + bw / 2, y - 4);
          }
          ctx.fillStyle = d === DAYS[TODAY_IDX] ? "#FFF" : "#555";
          ctx.font = "9px monospace";
          ctx.textAlign = "center";
          ctx.fillText(d, x + bw / 2, h - 14);
        });
      }
      if (pieRef.current) {
        const canvas = pieRef.current;
        const dpr = window.devicePixelRatio || 1;
        const size = 130;
        canvas.width = size * dpr;
        canvas.height = size * dpr;
        canvas.style.width = size + "px";
        canvas.style.height = size + "px";
        const ctx = canvas.getContext("2d");
        ctx.scale(dpr, dpr);
        const cx = size / 2, cy = size / 2, r = size / 2 - 8;
        const missedCount = allMissed.length;
        const doneA = (totalDone / totalEx) * Math.PI * 2;
        const missedA = (missedCount / totalEx) * Math.PI * 2;
        const pendA = Math.PI * 2 - doneA - missedA;
        let start = -Math.PI / 2;
        [[doneA, "#3CB85C"], [missedA, "#CC4A4A"], [Math.max(pendA, 0), "#2A2A2A"]].forEach(([angle, color]) => {
          if (angle <= 0) return;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, r, start, start + angle);
          ctx.closePath();
          ctx.fillStyle = color;
          ctx.fill();
          start += angle;
        });
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
        ctx.fillStyle = "#0C0C0C";
        ctx.fill();
        ctx.fillStyle = "#FFF";
        ctx.font = "bold 14px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(weekPct + "%", cx, cy);
      }
    }, 80);
    return () => clearTimeout(timer);
  }, [tab, checked, missed, activeDay]);

  const day = SCHEDULE[activeDay];
  const stats = getStats(activeDay);
  const S = styles;

  return (
    <div style={S.root}>
      {/* Top bar */}
      <div style={S.topbar}>
        <div>
          <div style={S.topLabel}>GYM TRACKER — RIBBED</div>
          <div style={S.topName}>{profile.name || "SET YOUR NAME"}</div>
        </div>
        <div style={{ display:"flex", gap:"8px", alignItems:"center" }}>
          {sentToday && <span style={S.sentBadge}>✓ SENT</span>}
          <button style={{ ...S.waBtn, background: day.color }} onClick={openWhatsApp}>WA</button>
        </div>
      </div>

      {/* Motivation */}
      <div style={S.motivStrip}>
        <span style={{ fontSize:"12px", flexShrink:0 }}>💬</span>
        <span style={S.motivText}>{motivation}</span>
      </div>

      {/* Tabs */}
      <div style={S.tabRow}>
        {[["today","TODAY"],["progress","PROGRESS"],["profile","PROFILE"]].map(([k,l]) => (
          <button key={k} style={{ ...S.tab, ...(tab===k ? { color:day.color, borderBottom:`2px solid ${day.color}` } : {}) }} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {/* ── TODAY TAB ── */}
      {tab === "today" && <>
        <div style={S.dayRow}>
          {DAYS.map((d) => {
            const s = getStats(d);
            const isActive = d === activeDay;
            const isToday = d === DAYS[TODAY_IDX];
            return (
              <button key={d} style={{ ...S.dayBtn, ...(isActive ? { color:SCHEDULE[d].color, borderBottom:`2px solid ${SCHEDULE[d].color}` } : {}) }} onClick={() => setActiveDay(d)}>
                <span style={{ fontSize:"9px", letterSpacing:"1px", display:"block" }}>{d}</span>
                {isToday && <span style={{ width:"4px", height:"4px", borderRadius:"50%", background:SCHEDULE[d].color, display:"block", margin:"2px auto 0" }} />}
                {s.done > 0 && <span style={{ fontSize:"8px", color:SCHEDULE[d].color, opacity:0.7, display:"block" }}>{s.done}/{s.total}</span>}
              </button>
            );
          })}
        </div>

        <div style={{ ...S.dayHeader, borderLeft:`3px solid ${day.color}` }}>
          <div>
            <div style={S.dayType}>{day.type.toUpperCase()} DAY</div>
            <div style={{ ...S.dayFocus, color:day.color }}>{day.focus}</div>
          </div>
          <div style={S.ringWrap}>
            <svg width="52" height="52" viewBox="0 0 52 52">
              <circle cx="26" cy="26" r="22" fill="none" stroke="#1E1E1E" strokeWidth="4"/>
              <circle cx="26" cy="26" r="22" fill="none" stroke={day.color} strokeWidth="4"
                strokeDasharray={`${stats.pct * 1.382} 138.2`} strokeLinecap="round"
                transform="rotate(-90 26 26)" style={{ transition:"stroke-dasharray .4s" }}/>
            </svg>
            <span style={{ ...S.ringPct, color:day.color }}>{stats.pct}%</span>
          </div>
        </div>

        <div style={S.exList}>
          {day.exercises.map((ex) => {
            const k = `${activeDay}_${ex.id}`;
            const isDone = !!checked[k];
            const isMissed = !!missed[k] && !isDone;
            return (
              <div key={ex.id} style={{ ...S.exCard, borderLeft:`3px solid ${isDone?"#3CB85C":isMissed?"#CC4A4A":day.color}`, background:isDone?"#0A140B":isMissed?"#140A0A":"#111" }}>
                <div style={{ display:"flex", justifyContent:"space-between", gap:"8px" }}>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:"13px", fontWeight:"600", color:isDone?"#3CB85C":isMissed?"#555":"#E0E0E0", textDecoration:isMissed?"line-through":"none", marginBottom:"4px" }}>{ex.name}</div>
                    <div style={{ display:"flex", gap:"12px", marginBottom:"5px" }}>
                      <span style={{ fontSize:"10px", color:day.color }}>{ex.sets}</span>
                      <span style={{ fontSize:"10px", color:"#444" }}>REST {ex.rest}</span>
                    </div>
                    <div style={{ fontSize:"10px", color:"#3A3A3A", fontStyle:"italic" }}>→ {ex.tip}</div>
                    <div style={{ fontSize:"9px", color:"#2A2A2A", marginTop:"2px" }}>▸ {ex.muscle}</div>
                    {isMissed && <div style={{ fontSize:"9px", color:"#CC4A4A", marginTop:"4px", letterSpacing:"2px" }}>⚠ MISSED → RESCHEDULE TOMORROW</div>}
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", gap:"5px", flexShrink:0 }}>
                    <button onClick={() => toggleDone(activeDay, ex.id)} style={{ ...S.actionBtn, borderColor:isDone?"#3CB85C":"#2A2A2A", background:isDone?"#1A3A1E":"#0A0A0A", color:isDone?"#3CB85C":"#444", fontSize:"15px" }}>
                      {isDone ? "✓" : "○"}
                    </button>
                    {!isDone && (
                      <button onClick={() => toggleMissed(activeDay, ex.id)} style={{ ...S.actionBtn, borderColor:isMissed?"#CC4A4A":"#1A1A1A", background:isMissed?"#1A0A0A":"#0A0A0A", color:isMissed?"#CC4A4A":"#2A2A2A", fontSize:"13px" }}>
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* SUBMIT BUTTON */}
        <div style={{ padding:"12px 12px 4px" }}>
          {stats.pct === 100 ? (
            <button onClick={openWhatsApp} style={{ width:"100%", padding:"16px", border:"none", borderRadius:"8px", background:"#25D366", color:"#000", fontSize:"13px", fontWeight:"700", letterSpacing:"2px", fontFamily:"inherit", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:"10px", boxSizing:"border-box" }}>
              <span style={{ fontSize:"18px" }}>🎉</span>
              <span>SESSION DONE — SEND TO WHATSAPP</span>
            </button>
          ) : (
            <div>
              <button onClick={openWhatsApp} style={{ width:"100%", padding:"14px", border:`1px solid ${day.color}`, borderRadius:"8px", background:"#0A0A0A", color:day.color, fontSize:"12px", fontWeight:"700", letterSpacing:"2px", fontFamily:"inherit", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:"10px", boxSizing:"border-box" }}>
                <span>📲</span>
                <span>SUBMIT & SEND LOG ({stats.done}/{stats.total} done)</span>
              </button>
              <div style={{ marginTop:"6px", textAlign:"center", fontSize:"9px", color:"#444", letterSpacing:"1px" }}>
                {stats.total - stats.done} exercises remaining — send anyway?
              </div>
            </div>
          )}
        </div>

        {allMissed.length > 0 && (
          <div style={S.missedBox}>
            <div style={{ fontSize:"9px", letterSpacing:"3px", color:"#CC4A4A", marginBottom:"8px" }}>RESCHEDULE TOMORROW</div>
            {allMissed.map(({ day: d, ex }) => (
              <div key={`${d}_${ex.id}`} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"6px 0", borderBottom:"1px solid #1A1A1A" }}>
                <div>
                  <span style={{ fontSize:"11px", color:"#888" }}>{ex.name}</span>
                  <span style={{ fontSize:"9px", color:"#444", marginLeft:"8px" }}>{d}</span>
                </div>
                <span style={{ fontSize:"9px", color:"#CC4A4A" }}>MISSED</span>
              </div>
            ))}
          </div>
        )}

        <div style={S.nutritionBox}>
          <div style={{ fontSize:"9px", letterSpacing:"3px", color:"#333", marginBottom:"8px" }}>RIBBED PROTOCOL — 70KG</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"8px" }}>
            {[["PROTEIN","140–160g/day"],["CALORIES","~2,200 (deficit)"],["WATER","3L+ daily"],["SLEEP","7–8h min"]].map(([l,v]) => (
              <div key={l}>
                <div style={{ fontSize:"8px", color:"#333", letterSpacing:"2px" }}>{l}</div>
                <div style={{ fontSize:"11px", color:"#777", marginTop:"1px" }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
      </>}

      {/* ── PROGRESS TAB ── */}
      {tab === "progress" && (
        <div style={{ padding:"16px" }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"8px", marginBottom:"16px" }}>
            {[["DONE",`${totalDone}/${totalEx}`,"#3CB85C"],["WEEK",`${weekPct}%`,day.color],["MISSED",`${allMissed.length}`,"#CC4A4A"]].map(([l,v,c]) => (
              <div key={l} style={{ background:"#111", border:"1px solid #1E1E1E", borderRadius:"6px", padding:"10px", textAlign:"center" }}>
                <div style={{ fontSize:"8px", color:"#444", letterSpacing:"2px" }}>{l}</div>
                <div style={{ fontSize:"18px", fontWeight:"700", color:c, marginTop:"2px" }}>{v}</div>
              </div>
            ))}
          </div>

          <div style={{ background:"#0D1A10", border:"1px solid #1A3A20", borderRadius:"6px", padding:"12px", marginBottom:"16px" }}>
            <div style={{ fontSize:"9px", letterSpacing:"3px", color:"#2A5A30", marginBottom:"6px" }}>YOUR BODY BLUEPRINT</div>
            <div style={{ fontSize:"12px", color:"#5A9A60", lineHeight:"1.7" }}>
              At <strong style={{ color:"#3CB85C" }}>70kg</strong>, your ideal ribbed physique needs <strong style={{ color:"#3CB85C" }}>~10–13% body fat</strong>.
              {" "}Stay consistent for <strong style={{ color:"#3CB85C" }}>{Math.max(1, 12 - Math.round(weekPct / 10))} more weeks</strong> and you'll see clear ab separation and muscle striations.
              {weekPct >= 80 ? " 🔥 You're crushing it this week!" : weekPct >= 50 ? " Keep pushing — past halfway." : " Every session counts."}
            </div>
          </div>

          <div style={{ background:"#0E0E0E", border:"1px solid #1A1A1A", borderRadius:"6px", padding:"12px", marginBottom:"16px" }}>
            <div style={{ fontSize:"9px", letterSpacing:"3px", color:"#333", marginBottom:"8px" }}>WEEKLY COMPLETION</div>
            <canvas ref={chartRef} style={{ width:"100%", height:"180px", display:"block" }} />
          </div>

          <div style={{ background:"#0E0E0E", border:"1px solid #1A1A1A", borderRadius:"6px", padding:"12px", marginBottom:"16px", display:"flex", gap:"16px", alignItems:"center" }}>
            <canvas ref={pieRef} style={{ width:"130px", height:"130px", flexShrink:0 }} />
            <div style={{ flex:1 }}>
              <div style={{ fontSize:"9px", letterSpacing:"3px", color:"#333", marginBottom:"12px" }}>ALL EXERCISES</div>
              {[["✓ Done",`${totalDone}`,"#3CB85C"],["✕ Missed",`${allMissed.length}`,"#CC4A4A"],["◌ Pending",`${totalEx - totalDone - allMissed.length}`,"#333"]].map(([l,v,c]) => (
                <div key={l} style={{ display:"flex", justifyContent:"space-between", padding:"4px 0", borderBottom:"1px solid #1A1A1A" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:"6px" }}>
                    <span style={{ width:"8px", height:"8px", borderRadius:"2px", background:c, display:"inline-block" }} />
                    <span style={{ fontSize:"11px", color:"#888" }}>{l}</span>
                  </div>
                  <span style={{ fontSize:"11px", color:c, fontWeight:"700" }}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ background:"#0E0E0E", border:"1px solid #1A1A1A", borderRadius:"6px", padding:"12px" }}>
            <div style={{ fontSize:"9px", letterSpacing:"3px", color:"#333", marginBottom:"8px" }}>DAY BY DAY</div>
            {DAYS.map(d => {
              const s = getStats(d);
              return (
                <div key={d} style={{ display:"flex", alignItems:"center", gap:"10px", padding:"5px 0", borderBottom:"1px solid #141414" }}>
                  <span style={{ fontSize:"9px", color:d===DAYS[TODAY_IDX]?"#FFF":"#555", width:"28px", letterSpacing:"1px" }}>{d}</span>
                  <div style={{ flex:1, height:"6px", background:"#1A1A1A", borderRadius:"3px", overflow:"hidden" }}>
                    <div style={{ width:`${s.pct}%`, height:"100%", background:SCHEDULE[d].color, borderRadius:"3px", transition:"width .3s" }} />
                  </div>
                  <span style={{ fontSize:"10px", color:SCHEDULE[d].color, width:"36px", textAlign:"right" }}>{s.done}/{s.total}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── PROFILE TAB ── */}
      {tab === "profile" && (
        <div style={{ padding:"16px" }}>
          <div style={{ background:"#111", border:"1px solid #1E1E1E", borderRadius:"8px", padding:"16px", marginBottom:"16px" }}>
            <div style={{ fontSize:"9px", letterSpacing:"3px", color:"#444", marginBottom:"12px" }}>YOUR PROFILE</div>
            {!editProfile ? (
              <>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"10px" }}>
                  <div>
                    <div style={{ fontSize:"9px", color:"#444", marginBottom:"3px" }}>NAME</div>
                    <div style={{ fontSize:"15px", color:profile.name?"#E0E0E0":"#444" }}>{profile.name || "Not set"}</div>
                  </div>
                  <div style={{ width:"44px", height:"44px", borderRadius:"50%", background:`${day.color}22`, border:`2px solid ${day.color}44`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"18px", color:day.color, fontWeight:"700" }}>
                    {profile.name ? profile.name[0].toUpperCase() : "?"}
                  </div>
                </div>
                <div style={{ marginBottom:"14px" }}>
                  <div style={{ fontSize:"9px", color:"#444", marginBottom:"3px" }}>WHATSAPP NUMBER</div>
                  <div style={{ fontSize:"14px", color:profile.wa?"#4ACC7A":"#444" }}>{profile.wa || "Not set"}</div>
                  <div style={{ fontSize:"9px", color:"#333", marginTop:"2px" }}>Include country code e.g. 9779823783486</div>
                </div>
                <button onClick={() => { setTmpName(profile.name); setTmpWa(profile.wa); setEditProfile(true); }} style={{ ...S.editBtn, background:day.color }}>
                  EDIT PROFILE
                </button>
              </>
            ) : (
              <>
                <div style={{ marginBottom:"12px" }}>
                  <div style={{ fontSize:"9px", color:"#555", marginBottom:"4px", letterSpacing:"2px" }}>YOUR NAME</div>
                  <input value={tmpName} onChange={e => setTmpName(e.target.value)} placeholder="e.g. Cadis" style={S.input} />
                </div>
                <div style={{ marginBottom:"16px" }}>
                  <div style={{ fontSize:"9px", color:"#555", marginBottom:"4px", letterSpacing:"2px" }}>WHATSAPP NUMBER</div>
                  <input value={tmpWa} onChange={e => setTmpWa(e.target.value)} placeholder="e.g. 9779823783486" type="tel" style={S.input} />
                  <div style={{ fontSize:"9px", color:"#333", marginTop:"4px" }}>No + sign, no spaces. Country code first.</div>
                </div>
                <div style={{ display:"flex", gap:"8px" }}>
                  <button onClick={() => { const p = { name:tmpName.trim(), wa:tmpWa.trim() }; setProfile(p); save("gym_profile", p); setEditProfile(false); }} style={{ ...S.editBtn, background:"#3CB85C", flex:1 }}>SAVE</button>
                  <button onClick={() => setEditProfile(false)} style={{ ...S.editBtn, background:"#2A2A2A", flex:1 }}>CANCEL</button>
                </div>
              </>
            )}
          </div>

          <div style={{ background:"#0D1A10", border:"1px solid #1A3A20", borderRadius:"8px", padding:"14px", marginBottom:"16px" }}>
            <div style={{ fontSize:"9px", letterSpacing:"3px", color:"#2A5A30", marginBottom:"8px" }}>SEND TODAY'S LOG</div>
            <div style={{ fontSize:"11px", color:"#5A9A60", lineHeight:"1.6", marginBottom:"12px" }}>
              Opens WhatsApp with your <strong style={{ color:"#3CB85C" }}>{DAY_NAMES[DAYS.indexOf(activeDay)]}</strong> session pre-filled. Just tap Send.
            </div>
            <button onClick={openWhatsApp} style={{ ...S.editBtn, background:"#25D366", width:"100%", padding:"12px" }}>
              📲 SEND TO MY WHATSAPP
            </button>
          </div>

          <div style={{ background:"#1A0A0A", border:"1px solid #3A1A1A", borderRadius:"8px", padding:"14px" }}>
            <div style={{ fontSize:"9px", letterSpacing:"3px", color:"#5A2A2A", marginBottom:"8px" }}>DANGER ZONE</div>
            <button onClick={() => { if (window.confirm("Reset all progress?")) { setCheckedSaved({}); setMissedSaved({}); } }} style={{ ...S.editBtn, background:"#CC4A4A", width:"100%" }}>
              RESET ALL PROGRESS
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  root: { minHeight:"100vh", background:"#0C0C0C", fontFamily:"'DM Mono','Courier New',monospace", color:"#E0E0E0", maxWidth:"480px", margin:"0 auto" },
  topbar: { display:"flex", justifyContent:"space-between", alignItems:"center", padding:"16px 18px 12px", borderBottom:"1px solid #1A1A1A" },
  topLabel: { fontSize:"8px", letterSpacing:"4px", color:"#444", marginBottom:"3px" },
  topName: { fontSize:"16px", fontWeight:"700", letterSpacing:"1px", color:"#FFF" },
  waBtn: { width:"36px", height:"36px", borderRadius:"50%", border:"none", cursor:"pointer", fontSize:"11px", fontWeight:"700", color:"#000", fontFamily:"'DM Mono','Courier New',monospace" },
  sentBadge: { fontSize:"8px", color:"#3CB85C", letterSpacing:"2px" },
  motivStrip: { padding:"10px 16px", background:"#0E0E0E", borderBottom:"1px solid #141414", display:"flex", gap:"8px", alignItems:"flex-start" },
  motivText: { fontSize:"10px", color:"#666", fontStyle:"italic", lineHeight:"1.6" },
  tabRow: { display:"flex", borderBottom:"1px solid #1A1A1A" },
  tab: { flex:1, padding:"10px", background:"transparent", border:"none", borderBottom:"2px solid transparent", color:"#444", cursor:"pointer", fontSize:"9px", letterSpacing:"2px", fontFamily:"inherit", transition:"all .15s" },
  dayRow: { display:"flex", borderBottom:"1px solid #1A1A1A", overflowX:"auto" },
  dayBtn: { flex:"0 0 auto", padding:"10px 12px", background:"transparent", border:"none", borderBottom:"2px solid transparent", color:"#444", cursor:"pointer", fontSize:"9px", letterSpacing:"1px", fontFamily:"inherit", transition:"all .15s", textAlign:"center", minWidth:"44px" },
  dayHeader: { display:"flex", justifyContent:"space-between", alignItems:"center", padding:"12px 16px", borderBottom:"1px solid #1A1A1A" },
  dayType: { fontSize:"8px", letterSpacing:"3px", color:"#444", marginBottom:"3px" },
  dayFocus: { fontSize:"14px", fontWeight:"700", letterSpacing:"1px" },
  ringWrap: { position:"relative", width:"52px", height:"52px", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center" },
  ringPct: { position:"absolute", fontSize:"11px", fontWeight:"700", fontFamily:"'DM Mono','Courier New',monospace" },
  exList: { padding:"10px 12px", display:"flex", flexDirection:"column", gap:"7px" },
  exCard: { padding:"11px 12px", borderRadius:"6px", border:"1px solid #1E1E1E", transition:"all .15s" },
  actionBtn: { width:"30px", height:"30px", borderRadius:"5px", border:"1px solid", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", transition:"all .15s", fontFamily:"inherit", background:"transparent" },
  missedBox: { margin:"0 12px 10px", padding:"12px", background:"#140A0A", border:"1px solid #3A1A1A", borderRadius:"6px" },
  nutritionBox: { margin:"0 12px 16px", padding:"12px 14px", background:"#0E0E0E", border:"1px solid #1E1E1E", borderRadius:"6px" },
  editBtn: { padding:"10px 16px", border:"none", borderRadius:"6px", cursor:"pointer", fontSize:"10px", fontWeight:"700", letterSpacing:"2px", fontFamily:"'DM Mono','Courier New',monospace", color:"#000" },
  input: { width:"100%", padding:"9px 12px", background:"#0A0A0A", border:"1px solid #2A2A2A", borderRadius:"5px", color:"#E0E0E0", fontSize:"13px", fontFamily:"'DM Mono','Courier New',monospace", boxSizing:"border-box", outline:"none" },
};
