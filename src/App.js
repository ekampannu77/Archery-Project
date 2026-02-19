import { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis } from "recharts";

const initialSessions = [
  { id: 1, date: "2025-11-01", score: 285, distance: 18, weather: "Indoor", bow: "Recurve", fatigue: 2, focus: 8, notes: "Great grouping" },
  { id: 2, date: "2025-11-08", score: 271, distance: 30, weather: "Windy", bow: "Recurve", fatigue: 4, focus: 6, notes: "Wind affected shots" },
  { id: 3, date: "2025-11-15", score: 290, distance: 18, weather: "Indoor", bow: "Recurve", fatigue: 1, focus: 9, notes: "Personal best attempt" },
  { id: 4, date: "2025-11-22", score: 278, distance: 50, weather: "Calm", bow: "Compound", fatigue: 3, focus: 7, notes: "First outdoor long distance" },
  { id: 5, date: "2025-12-01", score: 295, distance: 18, weather: "Indoor", bow: "Recurve", fatigue: 1, focus: 9, notes: "Competition prep" },
  { id: 6, date: "2025-12-10", score: 288, distance: 30, weather: "Calm", bow: "Recurve", fatigue: 2, focus: 8, notes: "Solid session" },
];

const weatherOptions = ["Indoor", "Calm", "Windy", "Rainy", "Hot"];
const bowOptions = ["Recurve", "Compound", "Traditional"];

function predictScore(sessions) {
  if (sessions.length < 2) return null;
  const recent = sessions.slice(-5);
  const avg = recent.reduce((sum, s) => sum + s.score, 0) / recent.length;
  const trend = recent.length > 1 ? (recent[recent.length - 1].score - recent[0].score) / recent.length : 0;
  return Math.round(avg + trend * 0.5);
}

function getInsights(sessions) {
  if (sessions.length < 3) return [];
  const insights = [];
  const indoorSessions = sessions.filter(s => s.weather === "Indoor");
  const outdoorSessions = sessions.filter(s => s.weather !== "Indoor");
  if (indoorSessions.length && outdoorSessions.length) {
    const indoorAvg = indoorSessions.reduce((s, x) => s + x.score, 0) / indoorSessions.length;
    const outdoorAvg = outdoorSessions.reduce((s, x) => s + x.score, 0) / outdoorSessions.length;
    if (indoorAvg > outdoorAvg + 5) insights.push(`You score ${Math.round(indoorAvg - outdoorAvg)} pts higher indoors`);
    else if (outdoorAvg > indoorAvg + 5) insights.push(`You perform ${Math.round(outdoorAvg - indoorAvg)} pts better outdoors`);
  }
  const lowFatigue = sessions.filter(s => s.fatigue <= 2);
  const highFatigue = sessions.filter(s => s.fatigue >= 4);
  if (lowFatigue.length && highFatigue.length) {
    const lowAvg = lowFatigue.reduce((s, x) => s + x.score, 0) / lowFatigue.length;
    const highAvg = highFatigue.reduce((s, x) => s + x.score, 0) / highFatigue.length;
    if (lowAvg > highAvg + 5) insights.push(`Rest matters: +${Math.round(lowAvg - highAvg)} pts when well-rested`);
  }
  const best = sessions.reduce((a, b) => a.score > b.score ? a : b);
  insights.push(`Best: ${best.score} pts (${best.weather}, ${best.distance}m)`);
  return insights;
}

export default function ArcheryTracker() {
  const [sessions, setSessions] = useState(initialSessions);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [form, setForm] = useState({ date: "", score: "", distance: 18, weather: "Indoor", bow: "Recurve", fatigue: 3, focus: 7, notes: "" });
  const [submitted, setSubmitted] = useState(false);

  const predicted = predictScore(sessions);
  const insights = getInsights(sessions);
  const avgScore = Math.round(sessions.reduce((s, x) => s + x.score, 0) / sessions.length);
  const bestScore = Math.max(...sessions.map(s => s.score));
  const totalSessions = sessions.length;

  const chartData = sessions.map((s, i) => ({ session: `S${i + 1}`, score: s.score, date: s.date }));

  const radarData = [
    { metric: "Consistency", value: Math.min(100, Math.round(100 - (Math.max(...sessions.map(s=>s.score)) - Math.min(...sessions.map(s=>s.score)))) ) },
    { metric: "Focus Avg", value: Math.round(sessions.reduce((s,x) => s + x.focus, 0) / sessions.length * 10) },
    { metric: "Rest Score", value: Math.round((5 - sessions.reduce((s,x) => s + x.fatigue, 0) / sessions.length) * 20) },
    { metric: "Progress", value: Math.min(100, Math.max(0, Math.round(((sessions[sessions.length-1]?.score - sessions[0]?.score) / sessions[0]?.score) * 1000 + 50))) },
    { metric: "Volume", value: Math.min(100, sessions.length * 8) },
  ];

  const handleSubmit = () => {
    if (!form.date || !form.score) return;
    const newSession = { ...form, id: Date.now(), score: parseInt(form.score), distance: parseInt(form.distance), fatigue: parseInt(form.fatigue), focus: parseInt(form.focus) };
    setSessions([...sessions, newSession]);
    setForm({ date: "", score: "", distance: 18, weather: "Indoor", bow: "Recurve", fatigue: 3, focus: 7, notes: "" });
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 2000);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0f", color: "#e8e0d0", fontFamily: "'Georgia', serif", position: "relative", overflow: "hidden" }}>
      {/* Background texture */}
      <div style={{ position: "fixed", inset: 0, backgroundImage: "radial-gradient(circle at 20% 20%, rgba(139,90,43,0.08) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(180,140,60,0.06) 0%, transparent 50%)", pointerEvents: "none" }} />

      {/* Target ring decoration */}
      <div style={{ position: "fixed", top: -200, right: -200, width: 500, height: 500, borderRadius: "50%", border: "1px solid rgba(180,140,60,0.06)", pointerEvents: "none" }} />
      <div style={{ position: "fixed", top: -150, right: -150, width: 400, height: 400, borderRadius: "50%", border: "1px solid rgba(180,140,60,0.08)", pointerEvents: "none" }} />
      <div style={{ position: "fixed", top: -100, right: -100, width: 300, height: 300, borderRadius: "50%", border: "1px solid rgba(180,140,60,0.1)", pointerEvents: "none" }} />

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "40px 20px" }}>
        {/* Header */}
        <div style={{ marginBottom: 40, borderBottom: "1px solid rgba(180,140,60,0.2)", paddingBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 8 }}>
            <div style={{ fontSize: 32 }}>🏹</div>
            <div>
              <h1 style={{ margin: 0, fontSize: 28, fontWeight: "normal", letterSpacing: 4, color: "#c8a84b", textTransform: "uppercase" }}>Archery Analytics</h1>
              <p style={{ margin: 0, fontSize: 11, letterSpacing: 3, color: "#7a6a4a", textTransform: "uppercase" }}>Performance Intelligence System</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <div style={{ display: "flex", gap: 4, marginBottom: 32, background: "rgba(255,255,255,0.03)", borderRadius: 8, padding: 4 }}>
          {["dashboard", "log session", "history"].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              style={{ flex: 1, padding: "10px 16px", background: activeTab === tab ? "rgba(180,140,60,0.2)" : "transparent", border: activeTab === tab ? "1px solid rgba(180,140,60,0.3)" : "1px solid transparent", borderRadius: 6, color: activeTab === tab ? "#c8a84b" : "#7a6a4a", cursor: "pointer", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", fontFamily: "Georgia, serif", transition: "all 0.2s" }}>
              {tab}
            </button>
          ))}
        </div>

        {/* DASHBOARD TAB */}
        {activeTab === "dashboard" && (
          <div>
            {/* Stats Row */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32 }}>
              {[
                { label: "Sessions", value: totalSessions, unit: "" },
                { label: "Average", value: avgScore, unit: "pts" },
                { label: "Personal Best", value: bestScore, unit: "pts" },
                { label: "AI Prediction", value: predicted || "—", unit: predicted ? "pts" : "" },
              ].map(stat => (
                <div key={stat.label} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(180,140,60,0.15)", borderRadius: 12, padding: "20px 16px", textAlign: "center" }}>
                  <div style={{ fontSize: 28, fontWeight: "bold", color: "#c8a84b", marginBottom: 4 }}>{stat.value}<span style={{ fontSize: 13, color: "#7a6a4a" }}>{stat.unit}</span></div>
                  <div style={{ fontSize: 10, letterSpacing: 2, color: "#5a4a2a", textTransform: "uppercase" }}>{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Chart */}
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(180,140,60,0.12)", borderRadius: 12, padding: 24, marginBottom: 24 }}>
              <h3 style={{ margin: "0 0 20px", fontSize: 11, letterSpacing: 3, color: "#7a6a4a", textTransform: "uppercase" }}>Score Progression</h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(180,140,60,0.08)" />
                  <XAxis dataKey="session" stroke="#5a4a2a" tick={{ fontSize: 11, fill: "#5a4a2a" }} />
                  <YAxis stroke="#5a4a2a" tick={{ fontSize: 11, fill: "#5a4a2a" }} domain={['auto', 'auto']} />
                  <Tooltip contentStyle={{ background: "#1a1a2a", border: "1px solid rgba(180,140,60,0.3)", borderRadius: 8, color: "#e8e0d0", fontSize: 12 }} />
                  <Line type="monotone" dataKey="score" stroke="#c8a84b" strokeWidth={2} dot={{ fill: "#c8a84b", strokeWidth: 0, r: 4 }} activeDot={{ r: 6, fill: "#e8c84b" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Radar + Insights */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(180,140,60,0.12)", borderRadius: 12, padding: 24 }}>
                <h3 style={{ margin: "0 0 16px", fontSize: 11, letterSpacing: 3, color: "#7a6a4a", textTransform: "uppercase" }}>Performance Profile</h3>
                <ResponsiveContainer width="100%" height={180}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(180,140,60,0.15)" />
                    <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: "#7a6a4a" }} />
                    <Radar dataKey="value" stroke="#c8a84b" fill="#c8a84b" fillOpacity={0.15} strokeWidth={1.5} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(180,140,60,0.12)", borderRadius: 12, padding: 24 }}>
                <h3 style={{ margin: "0 0 16px", fontSize: 11, letterSpacing: 3, color: "#7a6a4a", textTransform: "uppercase" }}>AI Insights</h3>
                {insights.map((insight, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, marginBottom: 12, alignItems: "flex-start" }}>
                    <span style={{ color: "#c8a84b", fontSize: 14, marginTop: 1 }}>→</span>
                    <p style={{ margin: 0, fontSize: 13, color: "#a89878", lineHeight: 1.5 }}>{insight}</p>
                  </div>
                ))}
                {predicted && (
                  <div style={{ marginTop: 16, padding: "12px", background: "rgba(180,140,60,0.08)", borderRadius: 8, border: "1px solid rgba(180,140,60,0.2)" }}>
                    <p style={{ margin: 0, fontSize: 11, color: "#7a6a4a", letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>Next Session Prediction</p>
                    <p style={{ margin: 0, fontSize: 22, color: "#c8a84b", fontWeight: "bold" }}>{predicted} <span style={{ fontSize: 13, color: "#7a6a4a" }}>pts</span></p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* LOG SESSION TAB */}
        {activeTab === "log session" && (
          <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(180,140,60,0.12)", borderRadius: 12, padding: 32, maxWidth: 560, margin: "0 auto" }}>
            <h3 style={{ margin: "0 0 28px", fontSize: 11, letterSpacing: 3, color: "#7a6a4a", textTransform: "uppercase" }}>Record New Session</h3>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              {[
                { label: "Date", key: "date", type: "date" },
                { label: "Score (pts)", key: "score", type: "number", placeholder: "e.g. 285" },
                { label: "Distance (m)", key: "distance", type: "number", placeholder: "e.g. 18" },
              ].map(field => (
                <div key={field.key} style={{ gridColumn: field.key === "date" ? "1" : "auto" }}>
                  <label style={{ display: "block", fontSize: 10, letterSpacing: 2, color: "#5a4a2a", textTransform: "uppercase", marginBottom: 6 }}>{field.label}</label>
                  <input type={field.type} value={form[field.key]} placeholder={field.placeholder}
                    onChange={e => setForm({ ...form, [field.key]: e.target.value })}
                    style={{ width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(180,140,60,0.2)", borderRadius: 6, padding: "10px 12px", color: "#e8e0d0", fontSize: 14, fontFamily: "Georgia, serif", boxSizing: "border-box", outline: "none" }} />
                </div>
              ))}

              {[
                { label: "Weather", key: "weather", options: weatherOptions },
                { label: "Bow Type", key: "bow", options: bowOptions },
              ].map(field => (
                <div key={field.key}>
                  <label style={{ display: "block", fontSize: 10, letterSpacing: 2, color: "#5a4a2a", textTransform: "uppercase", marginBottom: 6 }}>{field.label}</label>
                  <select value={form[field.key]} onChange={e => setForm({ ...form, [field.key]: e.target.value })}
                    style={{ width: "100%", background: "#1a1410", border: "1px solid rgba(180,140,60,0.2)", borderRadius: 6, padding: "10px 12px", color: "#e8e0d0", fontSize: 14, fontFamily: "Georgia, serif", boxSizing: "border-box", outline: "none" }}>
                    {field.options.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              ))}
            </div>

            {[
              { label: `Fatigue Level: ${form.fatigue}/5`, key: "fatigue", min: 1, max: 5 },
              { label: `Focus Level: ${form.focus}/10`, key: "focus", min: 1, max: 10 },
            ].map(slider => (
              <div key={slider.key} style={{ marginTop: 16 }}>
                <label style={{ display: "block", fontSize: 10, letterSpacing: 2, color: "#5a4a2a", textTransform: "uppercase", marginBottom: 6 }}>{slider.label}</label>
                <input type="range" min={slider.min} max={slider.max} value={form[slider.key]}
                  onChange={e => setForm({ ...form, [slider.key]: e.target.value })}
                  style={{ width: "100%", accentColor: "#c8a84b" }} />
              </div>
            ))}

            <div style={{ marginTop: 16 }}>
              <label style={{ display: "block", fontSize: 10, letterSpacing: 2, color: "#5a4a2a", textTransform: "uppercase", marginBottom: 6 }}>Notes</label>
              <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3} placeholder="Any observations from this session..."
                style={{ width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(180,140,60,0.2)", borderRadius: 6, padding: "10px 12px", color: "#e8e0d0", fontSize: 14, fontFamily: "Georgia, serif", resize: "vertical", boxSizing: "border-box", outline: "none" }} />
            </div>

            <button onClick={handleSubmit}
              style={{ marginTop: 24, width: "100%", padding: "14px", background: submitted ? "rgba(60,140,60,0.3)" : "rgba(180,140,60,0.2)", border: `1px solid ${submitted ? "rgba(60,180,60,0.4)" : "rgba(180,140,60,0.4)"}`, borderRadius: 8, color: submitted ? "#6be06b" : "#c8a84b", fontSize: 11, letterSpacing: 3, textTransform: "uppercase", cursor: "pointer", fontFamily: "Georgia, serif", transition: "all 0.3s" }}>
              {submitted ? "✓ Session Logged" : "Log Session"}
            </button>
          </div>
        )}

        {/* HISTORY TAB */}
        {activeTab === "history" && (
          <div>
            <div style={{ display: "grid", gap: 10 }}>
              {[...sessions].reverse().map((session, i) => (
                <div key={session.id} style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(180,140,60,0.12)", borderRadius: 10, padding: "16px 20px", display: "flex", alignItems: "center", gap: 20 }}>
                  <div style={{ textAlign: "center", minWidth: 60 }}>
                    <div style={{ fontSize: 24, fontWeight: "bold", color: "#c8a84b" }}>{session.score}</div>
                    <div style={{ fontSize: 9, color: "#5a4a2a", letterSpacing: 1, textTransform: "uppercase" }}>pts</div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", gap: 12, marginBottom: 4, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 11, color: "#a89878" }}>{session.date}</span>
                      <span style={{ fontSize: 11, color: "#7a6a4a" }}>•</span>
                      <span style={{ fontSize: 11, color: "#a89878" }}>{session.distance}m</span>
                      <span style={{ fontSize: 11, color: "#7a6a4a" }}>•</span>
                      <span style={{ fontSize: 11, color: "#a89878" }}>{session.weather}</span>
                      <span style={{ fontSize: 11, color: "#7a6a4a" }}>•</span>
                      <span style={{ fontSize: 11, color: "#a89878" }}>{session.bow}</span>
                    </div>
                    {session.notes && <p style={{ margin: 0, fontSize: 12, color: "#5a4a2a", fontStyle: "italic" }}>{session.notes}</p>}
                  </div>
                  <div style={{ display: "flex", gap: 12 }}>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 13, color: "#c8a84b" }}>{"●".repeat(session.focus).padEnd(10, "○")}</div>
                      <div style={{ fontSize: 9, color: "#5a4a2a", letterSpacing: 1 }}>FOCUS</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ marginTop: 40, textAlign: "center", fontSize: 10, color: "#3a2a1a", letterSpacing: 2, textTransform: "uppercase" }}>
          Archery Performance Analytics • Built by Ekamnoor Singh Pannu
        </div>
      </div>
    </div>
  );
}
