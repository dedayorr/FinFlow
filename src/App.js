import { useState, useCallback } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid
} from "recharts";
import "./App.css";

const CATEGORIES = {
  Food:      { keywords: ["restaurant","cafe","food","kfc","chicken","pizza","shawarma","eat","lunch","dinner","breakfast","eatery","suya","bukka","kitchen","grill","canteen"], color: "#c9f542" },
  Transport: { keywords: ["uber","bolt","taxi","fuel","petrol","diesel","bus","transport","fare","danfo","okada","keke","ride"], color: "#f5a742" },
  Groceries: { keywords: ["market","shoprite","spar","supermarket","grocery","konga","jumia","store","mart","shop","provisions"], color: "#42c9f5" },
  Bills:     { keywords: ["electricity","nepa","dstv","gotv","water","internet","airtime","data","mtn","airtel","glo","9mobile","subscription","netflix","spotify","ikedc","ekedc"], color: "#a542f5" },
  Health:    { keywords: ["pharmacy","hospital","clinic","doctor","medical","health","drug","chemist","lab"], color: "#f54290" },
  Transfer:  { keywords: ["transfer","sent","received","payment","credit","debit","pos","atm","withdrawal","deposit","bank"], color: "#7a8af5" },
  Other:     { keywords: [], color: "#7a7a8a" },
};

const BUDGETS = { Food: 30000, Transport: 15000, Groceries: 25000, Bills: 20000, Health: 10000, Transfer: 50000, Other: 10000 };

const SAMPLE_CSV = `Date,Description,Amount,Type
2024-05-01,ATM Withdrawal Ikeja,15000,DR
2024-05-02,KFC Victoria Island,4500,DR
2024-05-02,MTN Airtime Recharge,2000,DR
2024-05-03,Uber Ride Lagos,3200,DR
2024-05-04,Salary Credit,250000,CR
2024-05-05,Shoprite Lekki,18000,DR
2024-05-06,IKEDC Electricity Bill,12000,DR
2024-05-07,Bolt Ride Surulere,1800,DR
2024-05-08,Genesis Cinemas,6000,DR
2024-05-09,Pharmacy Drug Purchase,3500,DR
2024-05-10,Transfer To Friend,20000,DR
2024-05-11,Chicken Republic,2800,DR
2024-05-12,DStv Subscription,8900,DR
2024-05-13,Fuel Purchase Mobil,15000,DR
2024-05-14,Jumia Online Shopping,25000,DR
2024-05-15,Bank Transfer Received,50000,CR
2024-05-16,Uber Eats Order,5500,DR
2024-05-17,Airtel Data Bundle,4000,DR
2024-05-18,Clinic Visit Payment,7500,DR
2024-05-19,Shawarma Joint VI,2200,DR
2024-05-20,Gym Membership,15000,DR
2024-05-21,Bolt Ride,2100,DR
2024-05-22,Water Bill LSWC,3800,DR
2024-05-23,Transfer To Family,30000,DR
2024-05-24,Shoprite Ikeja,22000,DR
2024-05-25,Netflix Subscription,4500,DR
2024-05-26,Suya Spot Lekki,1800,DR
2024-05-27,Uber Trip,2500,DR
2024-05-28,Hospital Consultation,12000,DR
2024-05-30,Freelance Payment,80000,CR`;

function categorize(desc = "") {
  const d = desc.toLowerCase();
  for (const [cat, { keywords }] of Object.entries(CATEGORIES)) {
    if (cat === "Other") continue;
    if (keywords.some((k) => d.includes(k))) return cat;
  }
  return "Other";
}

function parseCSV(text) {
  const lines = text.trim().split("\n").filter((l) => l.trim());
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.replace(/"/g, "").trim().toLowerCase());
  const findCol = (...names) => names.reduce((f, n) => (f >= 0 ? f : headers.findIndex((h) => h.includes(n))), -1);
  const dateCol = findCol("date", "time");
  const descCol = findCol("description", "narration", "desc", "details", "remark", "particulars");
  const amtCol  = findCol("amount", "debit", "credit", "value");
  const typeCol = findCol("type", "dr/cr", "transaction type");
  const txns = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.replace(/"/g, "").trim());
    if (!cols[dateCol]) continue;
    let rawAmt = parseFloat((cols[amtCol] || "0").replace(/[^0-9.\-]/g, "")) || 0;
    const typeHint = (cols[typeCol] || "").toLowerCase();
    if (typeHint.includes("dr") || typeHint.includes("debit")) rawAmt = -Math.abs(rawAmt);
    else if (typeHint.includes("cr") || typeHint.includes("credit")) rawAmt = Math.abs(rawAmt);
    else if (rawAmt > 0) rawAmt = -rawAmt;
    const desc = cols[descCol] || cols[1] || "Transaction";
    const dateRaw = cols[dateCol] || "";
    const date = new Date(dateRaw);
    txns.push({ date: isNaN(date) ? dateRaw : date.toISOString().split("T")[0], desc, amount: rawAmt, category: categorize(desc) });
  }
  return txns.filter((t) => t.amount !== 0);
}

const fmt = (n) => "₦" + Math.abs(n).toLocaleString("en-NG", { minimumFractionDigits: 0 });

export default function App() {
  const [txns, setTxns] = useState([]);
  const [search, setSearch] = useState("");
  const [dragging, setDragging] = useState(false);

  const processData = (data) => setTxns(data);
  const reset = () => setTxns([]);

  const handleFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => processData(parseCSV(e.target.result));
    reader.readAsText(file);
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }, []);

  const expenses = txns.filter((t) => t.amount < 0);
  const income   = txns.filter((t) => t.amount > 0);
  const totalExp = expenses.reduce((s, t) => s + Math.abs(t.amount), 0);
  const totalInc = income.reduce((s, t) => s + t.amount, 0);

  const byCat = {};
  expenses.forEach((t) => { byCat[t.category] = (byCat[t.category] || 0) + Math.abs(t.amount); });
  const topCat = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
  const days = [...new Set(expenses.map((t) => t.date))].length || 1;

  const pieData = Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([name, value]) => ({ name, value }));

  const byDate = {};
  expenses.forEach((t) => { byDate[t.date] = (byDate[t.date] || 0) + Math.abs(t.amount); });
  const lineData = Object.entries(byDate).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([date, amount]) => ({ date: date.slice(5), amount }));

  const filtered = txns.filter((t) => !search || t.desc.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 50);

  if (txns.length === 0) {
    return (
      <div className="app">
        <div className="header">
          <h1>Finflow</h1>
          <p className="header-sub">Personal Finance Dashboard</p>
        </div>
        <div
          className={`upload-zone${dragging ? " drag" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <h2>Upload your bank statement</h2>
          <p>Drag & drop a CSV file, or click to browse.<br />Works with most bank exports (Zenith, GTBank, Access, CSV format).</p>
          <button className="upload-btn" onClick={() => document.getElementById("fileInput").click()}>Choose CSV file</button>
          <button className="sample-btn" onClick={() => processData(parseCSV(SAMPLE_CSV))}>Use sample data</button>
          <input type="file" id="fileInput" accept=".csv" onChange={(e) => handleFile(e.target.files[0])} style={{ display: "none" }} />
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="header">
        <div>
          <h1>Finflow</h1>
          <p className="header-sub">Personal Finance Dashboard</p>
        </div>
        <button className="reset-btn" onClick={reset}>← Upload new file</button>
      </div>

      {/* Stats */}
      <div className="stats">
        {[
          { label: "Total Spent", val: fmt(totalExp), cls: "danger", sub: `${expenses.length} transactions` },
          { label: "Total Income", val: fmt(totalInc), cls: "accent", sub: `${income.length} credits` },
          { label: "Net Balance", val: fmt(totalInc - totalExp), cls: totalInc - totalExp >= 0 ? "accent" : "danger" },
          { label: "Top Category", val: topCat?.[0] || "—", sub: topCat ? fmt(topCat[1]) : "" },
          { label: "Avg / Day", val: fmt(totalExp / days) },
        ].map((s) => (
          <div className="stat" key={s.label}>
            <div className="stat-label">{s.label}</div>
            <div className={`stat-val ${s.cls || ""}`}>{s.val}</div>
            {s.sub && <div className="stat-sub">{s.sub}</div>}
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="charts">
        <div className="chart-card">
          <div className="chart-title">Spending by category</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="40%" cy="50%" innerRadius={45} outerRadius={75} dataKey="value">
                {pieData.map((entry) => (
                  <Cell key={entry.name} fill={CATEGORIES[entry.name]?.color || "#888"} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => fmt(v)} contentStyle={{ background: "#18181c", border: "1px solid #2a2a32", borderRadius: 8, color: "#e8e6e1", fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="legend">
            {pieData.map((d) => (
              <div className="legend-item" key={d.name}>
                <div className="legend-dot" style={{ background: CATEGORIES[d.name]?.color || "#888" }} />
                {d.name} {Math.round((d.value / totalExp) * 100)}%
              </div>
            ))}
          </div>
        </div>
        <div className="chart-card">
          <div className="chart-title">Spending over time</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={lineData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a32" />
              <XAxis dataKey="date" tick={{ fill: "#7a7a8a", fontSize: 10 }} />
              <YAxis tick={{ fill: "#7a7a8a", fontSize: 10 }} />
              <Tooltip formatter={(v) => fmt(v)} contentStyle={{ background: "#18181c", border: "1px solid #2a2a32", borderRadius: 8, color: "#e8e6e1", fontSize: 12 }} />
              <Line type="monotone" dataKey="amount" stroke="#c9f542" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Transactions */}
      <div className="txn-card">
        <div className="txn-header">
          <div className="chart-title">Transactions</div>
          <input className="search" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <table>
          <thead><tr><th>Date</th><th>Description</th><th>Category</th><th style={{ textAlign: "right" }}>Amount</th></tr></thead>
          <tbody>
            {filtered.map((t, i) => (
              <tr key={i}>
                <td style={{ color: "#7a7a8a" }}>{t.date}</td>
                <td>{t.desc.slice(0, 38)}{t.desc.length > 38 ? "…" : ""}</td>
                <td>
                  <span className="cat-badge" style={{ background: (CATEGORIES[t.category]?.color || "#888") + "22", color: CATEGORIES[t.category]?.color || "#888" }}>
                    {t.category}
                  </span>
                </td>
                <td style={{ textAlign: "right" }} className={t.amount < 0 ? "amt-neg" : "amt-pos"}>
                  {t.amount < 0 ? "-" : "+"} {fmt(t.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Budget Bars */}
      <div className="chart-card">
        <div className="chart-title" style={{ marginBottom: 16 }}>Budget tracker</div>
        <div className="budgets">
          {Object.keys(CATEGORIES).filter((c) => c !== "Other" && byCat[c]).map((cat) => {
            const spent = byCat[cat] || 0;
            const budget = BUDGETS[cat];
            const pct = Math.min(100, Math.round((spent / budget) * 100));
            const color = pct >= 90 ? "#f54242" : pct >= 70 ? "#f5a742" : CATEGORIES[cat].color;
            return (
              <div className="budget-item" key={cat}>
                <div className="budget-top"><span>{cat}</span><span style={{ color: "#7a7a8a" }}>{fmt(spent)} / {fmt(budget)}</span></div>
                <div className="budget-bar-bg"><div className="budget-bar" style={{ width: `${pct}%`, background: color }} /></div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
