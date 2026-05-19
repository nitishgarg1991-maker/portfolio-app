
import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  ReferenceLine, Cell, LineChart, Line, CartesianGrid
} from "recharts";

// ── Data ──────────────────────────────────────────────────────────────────────

const holdings = [
  { id:"NVDA", name:"NVIDIA Corp.",        type:"stock",      sector:"Technology",    value:17500, cost:5700,  gain:11800, gainPct:207.0, daysHeld:890, ytdC:6.4,  tag:"Stock"       },
  { id:"QQQ",  name:"Invesco QQQ",         type:"etf",        sector:"Technology",    value:24100, cost:17400, gain:6700,  gainPct:38.5,  daysHeld:1080,ytdC:4.2,  tag:"ETF"         },
  { id:"AAPL", name:"Apple Inc.",          type:"stock",      sector:"Technology",    value:9607,  cost:6858,  gain:2749,  gainPct:40.1,  daysHeld:548, ytdC:2.8,  tag:"Stock"       },
  { id:"FXAIX",name:"Fidelity 500 Index",  type:"mutualfund", sector:"Broad Market",  value:22400, cost:17800, gain:4600,  gainPct:25.8,  daysHeld:820, ytdC:2.3,  tag:"Mutual Fund" },
  { id:"MSFT", name:"Microsoft Corp.",     type:"stock",      sector:"Technology",    value:10500, cost:7950,  gain:2550,  gainPct:32.1,  daysHeld:720, ytdC:1.9,  tag:"Stock"       },
  { id:"VTI",  name:"Vanguard Total Mkt",  type:"etf",        sector:"Broad Market",  value:18340, cost:14840, gain:3500,  gainPct:23.6,  daysHeld:920, ytdC:1.8,  tag:"ETF"         },
  { id:"PRGFX",name:"T. Rowe Growth Fund", type:"mutualfund", sector:"Technology",    value:11200, cost:9200,  gain:2000,  gainPct:21.7,  daysHeld:490, ytdC:1.1,  tag:"Mutual Fund" },
  { id:"JPM",  name:"JPMorgan Chase",      type:"stock",      sector:"Financials",    value:7940,  cost:6320,  gain:1620,  gainPct:25.6,  daysHeld:240, ytdC:0.9,  tag:"Stock"       },
  { id:"SPAXX",name:"Fidelity Money Mkt",  type:"moneymarket",sector:"Cash",          value:12500, cost:12500, gain:0,     gainPct:5.02,  daysHeld:null,ytdC:0.6,  tag:"Money Market",yld:5.02 },
  { id:"XLF",  name:"Financial Sel. SPDR", type:"etf",        sector:"Financials",    value:6180,  cost:5625,  gain:555,   gainPct:9.9,   daysHeld:365, ytdC:0.3,  tag:"ETF"         },
  { id:"AMZN", name:"Amazon.com",          type:"stock",      sector:"Consumer Disc.",value:5278,  cost:4984,  gain:294,   gainPct:5.9,   daysHeld:148, ytdC:0.2,  tag:"Stock"       },
  { id:"USTSY",name:"Treasury 4.5% 2026",  type:"bond",       sector:"Fixed Income",  value:9765,  cost:10000, gain:-235,  gainPct:-2.35, daysHeld:400, ytdC:0.4,  tag:"Bond"        },
  { id:"JNJ",  name:"Johnson & Johnson",   type:"stock",      sector:"Healthcare",    value:7360,  cost:8400,  gain:-1040, gainPct:-12.4, daysHeld:420, ytdC:-0.6, tag:"Stock"       },
  { id:"TLT",  name:"iShares 20+yr Tsy",   type:"etf",        sector:"Fixed Income",  value:8750,  cost:10800, gain:-2050, gainPct:-19.0, daysHeld:720, ytdC:-1.1, tag:"ETF"         },
];

const perfHistory = [
  {q:"Q2'21",port:100,sp:100},{q:"Q3'21",port:104,sp:105},{q:"Q4'21",port:110,sp:112},
  {q:"Q1'22",port:98,sp:95}, {q:"Q2'22",port:84,sp:81},  {q:"Q3'22",port:88,sp:86},
  {q:"Q4'22",port:87,sp:84}, {q:"Q1'23",port:96,sp:95},  {q:"Q2'23",port:103,sp:108},
  {q:"Q3'23",port:106,sp:110},{q:"Q4'23",port:114,sp:121},{q:"Q1'24",port:119,sp:128},
  {q:"Q2'24",port:124,sp:130},
];

const sectorAttrib = [
  { sector:"Technology",   portWt:42, benchWt:29, alloc:+2.1, sel:+3.8 },
  { sector:"Financials",   portWt:8,  benchWt:13, alloc:+0.4, sel:+0.3 },
  { sector:"Broad Market", portWt:24, benchWt:null,alloc:0.0,  sel:-0.6 },
  { sector:"Fixed Income", portWt:11, benchWt:0,  alloc:-1.8, sel:-0.4 },
  { sector:"Cash",         portWt:7,  benchWt:0,  alloc:-2.9, sel:+0.6 },
  { sector:"Healthcare",   portWt:4,  benchWt:13, alloc:-0.3, sel:-0.8 },
  { sector:"Consumer Disc.",portWt:3, benchWt:11, alloc:-0.2, sel:-0.1 },
];

const etfOverlap = [
  { stock:"NVDA",  direct:10.2, viaQQQ:1.9, viaVTI:1.0, viaMF:0.8, total:13.9, flag:true  },
  { stock:"MSFT",  direct:6.1,  viaQQQ:2.0, viaVTI:1.2, viaMF:0.8, total:10.1, flag:false },
  { stock:"AAPL",  direct:5.6,  viaQQQ:2.1, viaVTI:1.3, viaMF:0.9, total:9.9,  flag:false },
  { stock:"AMZN",  direct:3.1,  viaQQQ:1.3, viaVTI:0.9, viaMF:0.7, total:6.0,  flag:false },
  { stock:"GOOGL", direct:0,    viaQQQ:1.1, viaVTI:0.8, viaMF:0.6, total:2.5,  flag:false },
  { stock:"META",  direct:0,    viaQQQ:0.9, viaVTI:0.7, viaMF:0.4, total:2.0,  flag:false },
];

const taxRows = [
  { id:"NVDA",  name:"NVIDIA",       gain:11800,  daysHeld:890, status:"LTCG", daysToLT:0,   save:0,   action:null      },
  { id:"QQQ",   name:"QQQ",          gain:6700,   daysHeld:1080,status:"LTCG", daysToLT:0,   save:0,   action:null      },
  { id:"FXAIX", name:"Fidelity 500", gain:4600,   daysHeld:820, status:"LTCG", daysToLT:0,   save:0,   action:null      },
  { id:"VTI",   name:"VTI",          gain:3500,   daysHeld:920, status:"LTCG", daysToLT:0,   save:0,   action:null      },
  { id:"AAPL",  name:"Apple",        gain:2749,   daysHeld:548, status:"LTCG", daysToLT:0,   save:0,   action:null      },
  { id:"MSFT",  name:"Microsoft",    gain:2550,   daysHeld:720, status:"LTCG", daysToLT:0,   save:0,   action:null      },
  { id:"PRGFX", name:"T. Rowe",      gain:2000,   daysHeld:490, status:"LTCG", daysToLT:0,   save:0,   action:null      },
  { id:"JPM",   name:"JPMorgan",     gain:1620,   daysHeld:240, status:"STCG", daysToLT:125, save:276, action:"wait"    },
  { id:"XLF",   name:"XLF",          gain:555,    daysHeld:365, status:"LTCG", daysToLT:0,   save:0,   action:null      },
  { id:"AMZN",  name:"Amazon",       gain:294,    daysHeld:148, status:"STCG", daysToLT:217, save:47,  action:null      },
  { id:"USTSY", name:"Tsy Bond",     gain:-235,   daysHeld:400, status:"LOSS", daysToLT:0,   save:35,  action:"harvest" },
  { id:"JNJ",   name:"J&J",          gain:-1040,  daysHeld:420, status:"LOSS", daysToLT:0,   save:156, action:"harvest" },
  { id:"TLT",   name:"TLT",          gain:-2050,  daysHeld:720, status:"LOSS", daysToLT:0,   save:308, action:"harvest" },
];

const events = [
  { date:"Jun 2",  type:"earnings", ticker:"NVDA",  desc:"Q1 2025 earnings report",    note:"Consensus EPS $5.58 · Stock historically moves ±9% post-print", impact:"high" },
  { date:"Jun 5",  type:"dividend", ticker:"JNJ",   desc:"Ex-dividend date",            note:"$1.24/share · Qualified dividend, 15% tax rate",                 impact:"low"  },
  { date:"Jun 12", type:"macro",    ticker:"FED",   desc:"FOMC rate decision",          note:"88% probability of hold · TLT and Treasury position sensitive",  impact:"high" },
  { date:"Jun 17", type:"expiry",   ticker:"ALL",   desc:"Monthly options expiry",      note:"ETF rebalancing flows may create short-term price volatility",    impact:"med"  },
  { date:"Jun 30", type:"tax",      ticker:"TAX",   desc:"H1 tax checkpoint",           note:"YTD realized STCG $4,280 · TLT/JNJ harvest saves ~$464",         impact:"med"  },
  { date:"Jul 10", type:"earnings", ticker:"JPM",   desc:"Q2 earnings",                 note:"Held 240d · Reaches LTCG in 125 days — consider holding",         impact:"med"  },
  { date:"Aug 15", type:"income",   ticker:"USTSY", desc:"Treasury coupon payment",     note:"$225 coupon · Ordinary income (not qualified dividend rate)",     impact:"low"  },
];

// ── Shared UI ─────────────────────────────────────────────────────────────────

const Card = ({ children, style = {}, accent }) => (
  <div style={{
    background:"#FFFFFF", border:"1px solid #E8E6E1", borderRadius:12,
    padding:"16px 18px",
    borderLeft: accent ? `3px solid ${accent}` : undefined,
    ...style
  }}>
    {children}
  </div>
);

const SecTitle = ({ children, sub }) => (
  <div style={{ marginBottom:12 }}>
    <div style={{ fontSize:13, fontWeight:600, color:"#19180F", letterSpacing:"-0.01em" }}>{children}</div>
    {sub && <div style={{ fontSize:11, color:"#8C8B83", marginTop:2 }}>{sub}</div>}
  </div>
);

const Pill = ({ tone, children }) => {
  const map = {
    green:  { bg:"#ECFDF5", fg:"#065F46", bd:"#A7F3D0" },
    red:    { bg:"#FFF1F2", fg:"#9F1239", bd:"#FECDD3" },
    amber:  { bg:"#FFFBEB", fg:"#78350F", bd:"#FCD34D" },
    blue:   { bg:"#EFF6FF", fg:"#1E40AF", bd:"#BFDBFE" },
    purple: { bg:"#F5F3FF", fg:"#4C1D95", bd:"#DDD6FE" },
    gray:   { bg:"#F3F4F6", fg:"#374151", bd:"#E5E7EB" },
  };
  const t = map[tone] || map.gray;
  return (
    <span style={{ background:t.bg, color:t.fg, border:`1px solid ${t.bd}`, fontSize:10, fontWeight:600, padding:"2px 7px", borderRadius:4, display:"inline-block", letterSpacing:"0.02em", whiteSpace:"nowrap" }}>
      {children}
    </span>
  );
};

const ChartTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:"#19180F", color:"#F5F5F0", padding:"8px 12px", borderRadius:8, fontSize:11, lineHeight:1.6 }}>
      <div style={{ fontWeight:600, marginBottom:3 }}>{label}</div>
      {payload.map(p => (
        <div key={p.dataKey}>
          <span style={{ color: p.color }}>{p.name}</span>: {typeof p.value==="number" ? (p.value>=0?"+":"")+p.value.toFixed(1) : p.value}{p.unit||""}
        </div>
      ))}
    </div>
  );
};

const fmt = (v) => v >= 0 ? `+${v.toFixed(1)}` : v.toFixed(1);

// ── Macro event data ─────────────────────────────────────────────────────────

const macroEvents = [
  {
    q: "Q1'22", type:"fed",
    label:"Fed hike begins",
    detail:"March 16: First rate hike of the cycle (+25 bps). Fed signals aggressive tightening ahead. Your TLT position begins its sustained drawdown — long-duration bonds most sensitive to rate expectations.",
    portImpact:"−12 pp drawdown over next 2 quarters",
    color:"#DC2626",
  },
  {
    q: "Q2'22", type:"cpi",
    label:"CPI peaks 9.1%",
    detail:"June CPI print: 9.1% YoY — highest since 1981. Triggered a 75 bps hike in July. Broad equity selloff dragged both your portfolio (−16%) and the S&P (−19%) to cycle lows. Your tech overweight amplified the drawdown.",
    portImpact:"Portfolio trough: 84 (from 110)",
    color:"#EA580C",
  },
  {
    q: "Q1'23", type:"macro",
    label:"SVB collapse",
    detail:"Silicon Valley Bank failed March 10. Regional banking contagion fears briefly paused the Fed's hiking cycle. Your JPM and XLF positions sold off 8–12% in the week following, partially offsetting the broader market recovery.",
    portImpact:"XLF −9% in 5 trading days",
    color:"#7C3AED",
  },
  {
    q: "Q2'23", type:"earnings",
    label:"AI earnings rally",
    detail:"NVDA's May blowout earnings (revenue guidance +50%) ignited the AI trade. Your NVDA position gained +35% in Q2 alone, contributing +2.8 pp to your portfolio that quarter. QQQ and T. Rowe Growth also benefited significantly.",
    portImpact:"NVDA +35% in Q2 · Portfolio +7 pp",
    color:"#059669",
  },
  {
    q: "Q3'23", type:"macro",
    label:"10yr yield hits 5%",
    detail:"October: 10-year Treasury yield breached 5% for the first time since 2007. TLT fell another 9% in the quarter. This is the primary reason your portfolio trails the S&P 500 — long-duration fixed income has been a structural drag.",
    portImpact:"TLT −9% · Bond allocation costs −0.8 pp",
    color:"#7C3AED",
  },
  {
    q: "Q4'23", type:"fed",
    label:"Fed pivot signals",
    detail:"December FOMC: Fed signaled 3 rate cuts in 2024 dot plot. Equity markets surged and bonds partially recovered. Your NVDA, QQQ, and MSFT positions all rallied strongly, adding +8 pp to your Q4 return.",
    portImpact:"Portfolio +7 pp in Q4 · Best quarter in 3yr",
    color:"#DC2626",
  },
  {
    q: "Q1'24", type:"earnings",
    label:"NVDA blowout Q4",
    detail:"NVDA reported $22.1B revenue (+265% YoY), tripling consensus. Your NVDA position gained another +82% YTD through Q1, making it responsible for +6.4 pp of your total 14.2% YTD gain — more than any other holding.",
    portImpact:"NVDA +82% YTD through Q1 2024",
    color:"#059669",
  },
];

const EVENT_TYPES = [
  { id:"fed",      label:"Fed / rates", color:"#DC2626", bg:"#FFF1F2" },
  { id:"cpi",      label:"CPI print",   color:"#EA580C", bg:"#FFF7ED" },
  { id:"earnings", label:"Earnings",    color:"#059669", bg:"#ECFDF5" },
  { id:"macro",    label:"Macro shock", color:"#7C3AED", bg:"#F5F3FF" },
];

// Custom dot that renders event markers on the portfolio line
function MacroAnnotatedChart() {
  const [activeQ, setActiveQ] = useState(null);
  const [filter, setFilter] = useState(null); // null = show all

  const activeEvent = macroEvents.find(e => e.q === activeQ) || null;
  const visibleEvents = filter ? macroEvents.filter(e => e.type === filter) : macroEvents;
  const visibleQs = new Set(visibleEvents.map(e => e.q));

  // Build a lookup from quarter → event
  const evtByQ = Object.fromEntries(macroEvents.map(e => [e.q, e]));

  // CustomDot: renders on portfolio line at annotated quarters
  const PortfolioDot = (props) => {
    const { cx, cy, payload } = props;
    const evt = evtByQ[payload.q];
    if (!evt || !visibleQs.has(payload.q)) return null;
    const isActive = payload.q === activeQ;
    return (
      <g
        key={payload.q}
        style={{ cursor:"pointer" }}
        onClick={() => setActiveQ(isActive ? null : payload.q)}
      >
        {/* Vertical dashed line from top of chart area down to dot */}
        <line x1={cx} y1={cy - 20} x2={cx} y2={cy} stroke={evt.color} strokeWidth={1} strokeDasharray="3 2" opacity={0.5} />
        {/* Outer ring for active state */}
        {isActive && <circle cx={cx} cy={cy} r={11} fill={evt.color} opacity={0.15} />}
        {/* Dot */}
        <circle
          cx={cx} cy={cy} r={isActive ? 7 : 5.5}
          fill={isActive ? evt.color : "#fff"}
          stroke={evt.color} strokeWidth={2}
        />
        {/* Label above dot */}
        <text
          x={cx} y={cy - 26} textAnchor="middle"
          fontSize={9} fontWeight={600} fill={evt.color} opacity={0.9}
        >
          {evt.label.split(" ").slice(0,2).join(" ")}
        </text>
      </g>
    );
  };

  return (
    <Card>
      {/* Header row */}
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", flexWrap:"wrap", gap:8, marginBottom:10 }}>
        <SecTitle sub="Click an event marker on the chart to see its impact on your portfolio">
          3-yr performance vs S&P 500 · macro event overlay
        </SecTitle>
      </div>

      {/* Filter pills */}
      <div style={{ display:"flex", gap:6, marginBottom:14, flexWrap:"wrap" }}>
        <button
          onClick={() => setFilter(null)}
          style={{
            fontSize:11, padding:"3px 10px", borderRadius:999, cursor:"pointer",
            border:`1px solid ${!filter ? "#19180F" : "#E8E6E1"}`,
            background:!filter ? "#19180F" : "#fff",
            color:!filter ? "#fff" : "#8C8B83", fontWeight:500,
          }}
        >All events</button>
        {EVENT_TYPES.map(t => (
          <button
            key={t.id}
            onClick={() => setFilter(filter === t.id ? null : t.id)}
            style={{
              fontSize:11, padding:"3px 10px", borderRadius:999, cursor:"pointer",
              border:`1px solid ${filter===t.id ? t.color : "#E8E6E1"}`,
              background:filter===t.id ? t.bg : "#fff",
              color:filter===t.id ? t.color : "#8C8B83", fontWeight:500,
            }}
          >
            <span style={{ display:"inline-block", width:7, height:7, borderRadius:"50%", background:t.color, marginRight:5, verticalAlign:"middle" }} />
            {t.label}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div style={{ position:"relative" }}>
        <ResponsiveContainer width="100%" height={230}>
          <LineChart data={perfHistory} margin={{ top:40, right:12, bottom:0, left:-24 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F2F0EA" />
            <XAxis dataKey="q" tick={{ fontSize:10, fill:"#B0AFA8" }} />
            <YAxis tick={{ fontSize:10, fill:"#B0AFA8" }} domain={[75, 145]} />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const evt = evtByQ[label];
                return (
                  <div style={{ background:"#19180F", color:"#F5F5F0", padding:"10px 13px", borderRadius:9, fontSize:11, lineHeight:1.65, maxWidth:220 }}>
                    <div style={{ fontWeight:700, marginBottom:4 }}>{label}</div>
                    {payload.map(p => (
                      <div key={p.dataKey}>
                        <span style={{ color:p.color }}>{p.name}</span>: {p.value.toFixed(1)}
                      </div>
                    ))}
                    {evt && visibleQs.has(label) && (
                      <div style={{ marginTop:7, paddingTop:7, borderTop:"1px solid #333", color:"#FDE68A", fontSize:10 }}>
                        📌 {evt.label} — click marker for details
                      </div>
                    )}
                  </div>
                );
              }}
            />
            <Line
              type="monotone" dataKey="port" stroke="#3B7DEF" strokeWidth={2.5}
              name="Portfolio" dot={PortfolioDot} activeDot={{ r:5, fill:"#3B7DEF" }}
            />
            <Line
              type="monotone" dataKey="sp" stroke="#D0CEC5" strokeWidth={2}
              strokeDasharray="6 3" name="S&P 500" dot={false}
              activeDot={{ r:4, fill:"#D0CEC5" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Active event detail callout */}
      {activeEvent && (
        <div style={{
          marginTop:14, padding:"13px 16px",
          background: activeEvent.type==="earnings"?"#F0FDF4":activeEvent.type==="fed"?"#FFF1F2":activeEvent.type==="cpi"?"#FFF7ED":"#F5F3FF",
          border:`1px solid ${activeEvent.color}30`,
          borderLeft:`3px solid ${activeEvent.color}`,
          borderRadius:10,
        }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:6 }}>
            <div style={{ fontSize:13, fontWeight:700, color:"#19180F" }}>
              📌 {activeEvent.label}
              <span style={{ fontSize:11, fontWeight:400, color:"#8C8B83", marginLeft:8 }}>{activeEvent.q}</span>
            </div>
            <button
              onClick={() => setActiveQ(null)}
              style={{ background:"none", border:"none", cursor:"pointer", color:"#B0AFA8", fontSize:14, lineHeight:1 }}
            >✕</button>
          </div>
          <div style={{ fontSize:12, color:"#2D2C28", lineHeight:1.7, marginBottom:8 }}>{activeEvent.detail}</div>
          <div style={{ fontSize:11, fontWeight:600, color:activeEvent.color }}>
            Portfolio impact: {activeEvent.portImpact}
          </div>
        </div>
      )}

      {!activeEvent && (
        <div style={{ marginTop:10, fontSize:11, color:"#B0AFA8", textAlign:"center" }}>
          Click any coloured dot on the chart to see what drove that move
        </div>
      )}

      {/* Legend */}
      <div style={{ display:"flex", gap:18, marginTop:12, flexWrap:"wrap" }}>
        <div style={{ display:"flex", alignItems:"center", gap:6, fontSize:11, color:"#6E6D65" }}>
          <div style={{ width:20, height:2.5, background:"#3B7DEF", borderRadius:2 }} />Portfolio: +23.9% (3yr)
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:6, fontSize:11, color:"#6E6D65" }}>
          <div style={{ width:20, height:2, borderTop:"2px dashed #D0CEC5" }} />S&P 500: +29.8% (3yr)
        </div>
        <div style={{ marginLeft:"auto", fontSize:11, color:"#9F1239", fontWeight:500 }}>−5.9 pp vs benchmark</div>
      </div>
    </Card>
  );
}

// ── Tab: Digest ───────────────────────────────────────────────────────────────

function DigestTab() {
  const signals = [
    { bg:"#FFF7ED", bd:"#FED7AA", icon:"⚠", label:"ETF overlap risk",     text:"True NVDA exposure is 13.9% — 3.7 pp above stated direct weight due to QQQ, VTI, T. Rowe holdings" },
    { bg:"#FFF1F2", bd:"#FECACA", icon:"💡", label:"Tax harvest opportunity", text:"TLT + JNJ losses of $3,090 can offset realized gains. Est. $464 in tax savings available now" },
    { bg:"#FFFBEB", bd:"#FDE68A", icon:"⏳", label:"STCG → LTCG conversion",  text:"JPMorgan converts to long-term in 125 days. Waiting saves $276 in taxes on $1,620 gain" },
    { bg:"#F0FDF4", bd:"#A7F3D0", icon:"💵", label:"Cash opportunity cost",   text:"$12,500 in money market at 5.02%. Full equity deployment would have added ~$620 YTD" },
  ];
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      <Card accent="#3B7DEF">
        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
          <span style={{ fontSize:11, fontWeight:600, color:"#1D62CC", letterSpacing:"0.04em", textTransform:"uppercase" }}>AI Portfolio Digest · May 18, 2024</span>
          <span style={{ marginLeft:"auto", fontSize:10, color:"#8C8B83", border:"1px solid #E8E6E1", borderRadius:4, padding:"2px 7px" }}>RAG-grounded</span>
        </div>
        <p style={{ fontSize:13, lineHeight:1.75, color:"#2D2C28", margin:"0 0 10px" }}>
          Your portfolio returned <strong>+14.2% YTD</strong>, trailing the S&P 500 by 4.5 percentage points.
          {" "}<strong>NVIDIA contributed +6.4 pp</strong> — the single largest driver — on AI infrastructure demand,
          with data center revenue up 427% YoY in its April print.
          QQQ and T. Rowe Growth added a further +5.3 pp between them.
        </p>
        <p style={{ fontSize:13, lineHeight:1.75, color:"#2D2C28", margin:"0 0 10px" }}>
          The benchmark gap traces to two structural drags: your <strong>TLT position cost −1.1 pp</strong> as
          long-duration Treasuries fell on sticky inflation data, and a <strong>7% cash allocation (SPAXX)
          represents ~2.3 pp of opportunity cost</strong> against a strong equity rally. J&amp;J also subtracted 0.6 pp,
          weighed by litigation overhang and defensive rotation out of healthcare.
        </p>
        <p style={{ fontSize:13, lineHeight:1.75, color:"#2D2C28", margin:0 }}>
          Looking ahead: <strong>NVDA reports Jun 2</strong> (consensus EPS $5.58, stock historically moves ±9%),
          and the <strong>FOMC meets Jun 12</strong> — a hold is broadly expected, but any hawkish guidance would
          pressure your fixed income positions. The H1 tax window closes Jun 30.
        </p>
        <div style={{ marginTop:12, paddingTop:10, borderTop:"1px solid #F0EEE8", fontSize:11, color:"#B0AFA8" }}>
          Sources: NVDA 10-Q Apr 24 · BLS CPI May 15 · CME FedWatch · Not financial advice
        </div>
      </Card>

      <MacroAnnotatedChart />

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(195px, 1fr))", gap:10 }}>
        {signals.map(s => (
          <div key={s.label} style={{ background:s.bg, border:`1px solid ${s.bd}`, borderRadius:10, padding:"12px 14px" }}>
            <div style={{ fontSize:12, fontWeight:600, color:"#19180F", marginBottom:5 }}>{s.icon} {s.label}</div>
            <div style={{ fontSize:11, color:"#4B4A42", lineHeight:1.55 }}>{s.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Tab: Attribution ──────────────────────────────────────────────────────────

function AttributionTab() {
  const contribData = [...holdings]
    .sort((a,b) => b.ytdC - a.ytdC)
    .map(h => ({ name:h.id, full:h.name, value:h.ytdC }));

  const posSum = contribData.filter(d=>d.value>0).reduce((s,d)=>s+d.value,0);
  const negSum = contribData.filter(d=>d.value<0).reduce((s,d)=>s+d.value,0);

  const sortedSectors = [...sectorAttrib].sort((a,b)=>(b.alloc+b.sel)-(a.alloc+a.sel));

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      <Card>
        <SecTitle sub="YTD contribution in percentage points (pp) to portfolio return">Why: what drove your +14.2% YTD return?</SecTitle>
        <div style={{ display:"flex", gap:10, marginBottom:14, flexWrap:"wrap" }}>
          <div style={{ background:"#ECFDF5", border:"1px solid #A7F3D0", borderRadius:8, padding:"8px 14px", fontSize:12, color:"#064E3B" }}>
            Positive drivers <strong>+{posSum.toFixed(1)} pp</strong>
          </div>
          <div style={{ background:"#FFF1F2", border:"1px solid #FECDD3", borderRadius:8, padding:"8px 14px", fontSize:12, color:"#9F1239" }}>
            Drags <strong>{negSum.toFixed(1)} pp</strong>
          </div>
          <div style={{ background:"#EFF6FF", border:"1px solid #BFDBFE", borderRadius:8, padding:"8px 14px", fontSize:12, color:"#1E40AF", marginLeft:"auto" }}>
            Net: <strong>+14.2% YTD</strong>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={contribData} layout="vertical" margin={{ top:0, right:40, bottom:0, left:52 }}>
            <XAxis type="number" tick={{ fontSize:10, fill:"#B0AFA8" }}
              tickFormatter={v=>(v>=0?"+":"")+v.toFixed(1)+"%"} />
            <YAxis type="category" dataKey="name" tick={{ fontSize:11, fill:"#4B4A42", fontWeight:500 }} width={50} />
            <ReferenceLine x={0} stroke="#E8E6E1" strokeWidth={1.5} />
            <Tooltip
              formatter={(val,_,props)=>[(val>=0?"+":"")+val.toFixed(2)+" pp", props.payload.full]}
              labelFormatter={()=>""}
              contentStyle={{ background:"#FFFFFF", color:"#19180F", border:"1px solid #E8E6E1", borderRadius:8, fontSize:11, boxShadow:"0 2px 8px rgba(0,0,0,0.08)" }}
            />
            <Bar dataKey="value" radius={[0,3,3,0]} maxBarSize={18}>
              {contribData.map(e => (
                <Cell key={e.name} fill={e.value>=0 ? "#16A34A" : "#DC2626"} fillOpacity={0.7 + Math.abs(e.value)/6.4 * 0.3} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card>
        <SecTitle sub="How sector over/underweighting (allocation) and stock selection within sectors contributed">Sector attribution vs. S&P 500</SecTitle>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
            <thead>
              <tr style={{ borderBottom:"1px solid #E8E6E1" }}>
                {["Sector","Port wt","S&P wt","Alloc effect","Selection","Total"].map((h,i)=>(
                  <th key={h} style={{ textAlign:i===0?"left":"right", padding:"6px 10px", color:"#8C8B83", fontWeight:500, fontSize:11 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedSectors.map(row=>{
                const total = row.alloc + row.sel;
                return (
                  <tr key={row.sector} style={{ borderBottom:"1px solid #F5F3ED" }}>
                    <td style={{ padding:"9px 10px", fontWeight:500, fontSize:12 }}>{row.sector}</td>
                    <td style={{ textAlign:"right", padding:"9px 10px", color:"#4B4A42" }}>{row.portWt}%</td>
                    <td style={{ textAlign:"right", padding:"9px 10px", color:"#8C8B83" }}>{row.benchWt!=null?row.benchWt+"%":"—"}</td>
                    <td style={{ textAlign:"right", padding:"9px 10px", fontWeight:500, color:row.alloc>=0?"#065F46":"#9F1239" }}>
                      {fmt(row.alloc)}
                    </td>
                    <td style={{ textAlign:"right", padding:"9px 10px", fontWeight:500, color:row.sel>=0?"#065F46":"#9F1239" }}>
                      {fmt(row.sel)}
                    </td>
                    <td style={{ textAlign:"right", padding:"9px 10px" }}>
                      <span style={{ background:total>=0?"#ECFDF5":"#FFF1F2", color:total>=0?"#065F46":"#9F1239", padding:"3px 9px", borderRadius:5, fontWeight:600 }}>
                        {fmt(total)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div style={{ marginTop:12, padding:"10px 12px", background:"#F8F6F0", borderRadius:8, fontSize:11, color:"#6E6D65", lineHeight:1.6 }}>
          <strong>How to read:</strong> Allocation effect = did overweighting/underweighting this sector help or hurt?
          Selection effect = did your specific picks within the sector beat the sector average?
          Your 42% tech overweight added +2.1 pp, and your individual tech picks added a further +3.8 pp above the sector index.
          Fixed income drag (−2.2 pp total) came mainly from TLT's duration losses.
        </div>
      </Card>
    </div>
  );
}

// ── Tab: Health ───────────────────────────────────────────────────────────────

function HealthTab() {
  const MAX_BAR = 14;
  const sectors = [
    { sector:"Technology",   weight:42, bench:29, flag:true  },
    { sector:"Broad Market", weight:24, bench:null            },
    { sector:"Fixed Income", weight:11, bench:0               },
    { sector:"Cash",         weight:7,  bench:0               },
    { sector:"Financials",   weight:8,  bench:13              },
    { sector:"Healthcare",   weight:4,  bench:13              },
    { sector:"Consumer Disc.",weight:3, bench:11              },
  ];
  const driftRows = [
    { label:"Large Cap",     cur:72, entry:64 },
    { label:"Mid Cap",       cur:14, entry:20 },
    { label:"Small Cap",     cur:4,  entry:8  },
    { label:"Intl / Other",  cur:3,  entry:4  },
    { label:"Fixed / Cash",  cur:18, entry:14 },
  ];

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      <Card>
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", flexWrap:"wrap", gap:8, marginBottom:12 }}>
          <SecTitle sub="True % exposure after unwrapping what's inside QQQ, VTI, and T. Rowe Growth">ETF overlap detector</SecTitle>
          <Pill tone="amber">⚠ Hidden concentration detected</Pill>
        </div>
        <p style={{ fontSize:12, color:"#6E6D65", lineHeight:1.65, marginBottom:16 }}>
          You hold QQQ, VTI, and T. Rowe Growth alongside individual Mag-7 names. Your <em>stated</em> NVDA position is
          10.2% of portfolio — but once you account for the same stock living inside each fund, your <strong>true NVDA exposure is 13.9%</strong>.
          Total Mag-7 true exposure: <strong>~44%</strong> vs. 31% stated.
        </p>
        <div style={{ display:"flex", gap:10, marginBottom:14, fontSize:11, flexWrap:"wrap" }}>
          {[
            { color:"#1D62CC", label:"Direct position"  },
            { color:"#60A5FA", label:"Via QQQ"           },
            { color:"#93C5FD", label:"Via VTI"           },
            { color:"#BFDBFE", label:"Via T. Rowe / MF"  },
          ].map(l => (
            <div key={l.label} style={{ display:"flex", alignItems:"center", gap:5, color:"#6E6D65" }}>
              <div style={{ width:10, height:10, borderRadius:2, background:l.color }} />{l.label}
            </div>
          ))}
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          {etfOverlap.map(row => (
            <div key={row.stock}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                <span style={{ fontSize:13, fontWeight:600, color: row.flag?"#9F1239":"#19180F" }}>{row.stock}</span>
                <div style={{ display:"flex", gap:10, fontSize:12 }}>
                  <span style={{ color:"#8C8B83" }}>Direct: {row.direct}%</span>
                  <span style={{ fontWeight:700, color:row.total>10?"#9F1239":"#19180F" }}>{row.total.toFixed(1)}% true</span>
                </div>
              </div>
              <div style={{ height:22, background:"#F5F3ED", borderRadius:5, overflow:"hidden", display:"flex" }}>
                {row.direct>0 && <div style={{ width:`${(row.direct/MAX_BAR)*100}%`, background:"#1D62CC", height:"100%" }} title={`Direct: ${row.direct}%`} />}
                {row.viaQQQ>0 && <div style={{ width:`${(row.viaQQQ/MAX_BAR)*100}%`, background:"#60A5FA", height:"100%" }} title={`Via QQQ: ${row.viaQQQ}%`} />}
                {row.viaVTI>0 && <div style={{ width:`${(row.viaVTI/MAX_BAR)*100}%`, background:"#93C5FD", height:"100%" }} title={`Via VTI: ${row.viaVTI}%`} />}
                {row.viaMF>0  && <div style={{ width:`${(row.viaMF/MAX_BAR)*100}%`,  background:"#BFDBFE", height:"100%" }} title={`Via MF: ${row.viaMF}%`}   />}
              </div>
              <div style={{ fontSize:10, color:"#B0AFA8", marginTop:3 }}>
                via QQQ {row.viaQQQ}% · via VTI {row.viaVTI}% · via MF {row.viaMF}%
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
        <Card>
          <SecTitle sub="Current sector breakdown vs. benchmark">Sector concentration</SecTitle>
          {sectors.map(s => (
            <div key={s.sector} style={{ marginBottom:9 }}>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginBottom:3 }}>
                <span style={{ display:"flex", alignItems:"center", gap:5, fontWeight:s.flag?600:400 }}>
                  {s.flag && <span style={{ color:"#D97706", fontSize:10 }}>▲</span>}
                  {s.sector}
                </span>
                <span style={{ fontWeight:600, color:s.flag?"#92400E":"#19180F" }}>{s.weight}%</span>
              </div>
              <div style={{ height:7, background:"#F5F3ED", borderRadius:4, overflow:"hidden" }}>
                <div style={{ width:`${s.weight}%`, height:"100%", background:s.flag?"#F59E0B":"#3B7DEF", opacity:0.75, borderRadius:4 }} />
              </div>
              {s.bench!=null && <div style={{ fontSize:10, color:"#B0AFA8", marginTop:2 }}>S&P 500 weight: {s.bench}%</div>}
            </div>
          ))}
        </Card>

        <Card>
          <SecTitle sub="Market cap mix drift since inception">Style drift</SecTitle>
          <p style={{ fontSize:11, color:"#8C8B83", lineHeight:1.55, marginBottom:12 }}>
            Large-cap weight has grown from 64% → 72% as mega-cap tech outperformed.
            Mid and small cap positions are proportionally diluted.
          </p>
          {driftRows.map(r => {
            const diff = r.cur - r.entry;
            const driftColor = diff > 5 ? "#3B7DEF" : diff < -3 ? "#EF4444" : "#10B981";
            return (
              <div key={r.label} style={{ marginBottom:11 }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginBottom:4 }}>
                  <span>{r.label}</span>
                  <div style={{ display:"flex", gap:8, fontSize:11 }}>
                    <span style={{ color:"#8C8B83" }}>Entry {r.entry}%</span>
                    <span style={{ fontWeight:600, color:diff!==0?driftColor:"#19180F" }}>
                      Now {r.cur}% {diff!==0 && `(${diff>0?"+":""}${diff}pp)`}
                    </span>
                  </div>
                </div>
                <div style={{ height:8, background:"#F5F3ED", borderRadius:4, overflow:"hidden", position:"relative" }}>
                  <div style={{ width:`${r.entry}%`, height:"100%", background:"#D0CEC5", borderRadius:4, position:"absolute" }} />
                  <div style={{ width:`${r.cur}%`, height:"100%", background:driftColor, opacity:0.55, borderRadius:4, position:"absolute" }} />
                </div>
              </div>
            );
          })}
          <div style={{ marginTop:8, padding:"8px 10px", background:"#EFF6FF", borderRadius:8, fontSize:11, color:"#1E40AF" }}>
            Consider rebalancing if large-cap concentration exceeds your risk tolerance
          </div>
        </Card>
      </div>
    </div>
  );
}

// ── Tab: Tax ──────────────────────────────────────────────────────────────────

function TaxTab() {
  const harvestable = taxRows.filter(r=>r.action==="harvest");
  const totalSave = harvestable.reduce((s,r)=>s+r.save,0);
  const totalLoss  = harvestable.reduce((s,r)=>s+Math.abs(r.gain),0);

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10 }}>
        {[
          { label:"YTD realized gains",  val:"$4,280",  sub:"Short-term (ordinary rates)", c:"#9F1239" },
          { label:"Harvestable losses",  val:"$3,325",  sub:"TLT + JNJ + Treasury bond",   c:"#9F1239" },
          { label:"Est. tax saving",     val:"$"+totalSave,sub:"If losses harvested today", c:"#065F46" },
          { label:"STCG conversion opp.",val:"$276",    sub:"Wait 125d on JPM",             c:"#78350F" },
        ].map(m=>(
          <div key={m.label} style={{ background:"#FFFFFF", border:"1px solid #E8E6E1", borderRadius:10, padding:"12px 14px" }}>
            <div style={{ fontSize:11, color:"#8C8B83", marginBottom:4 }}>{m.label}</div>
            <div style={{ fontSize:20, fontWeight:700, color:m.c, letterSpacing:"-0.02em" }}>{m.val}</div>
            <div style={{ fontSize:10, color:"#B0AFA8", marginTop:2 }}>{m.sub}</div>
          </div>
        ))}
      </div>

      <Card>
        <SecTitle sub="Holding period and tax status for each position — 1 year threshold separates 15% LTCG from ordinary rates">Holding period tracker & tax status</SecTitle>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
            <thead>
              <tr style={{ borderBottom:"1px solid #E8E6E1" }}>
                {["Position","Unrealized G/L","Days held","Holding period","Signal"].map((h,i)=>(
                  <th key={h} style={{ textAlign:i===0?"left":"center", padding:"6px 10px", color:"#8C8B83", fontWeight:500, fontSize:11 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {taxRows.map(row => (
                <tr key={row.id} style={{ borderBottom:"1px solid #F5F3ED", background:row.action==="harvest"?"#FFF8F8":row.action==="wait"?"#FFFEF0":"transparent" }}>
                  <td style={{ padding:"9px 10px", fontWeight:600, fontSize:12 }}>{row.name}</td>
                  <td style={{ textAlign:"right", padding:"9px 10px", fontWeight:600, color:row.gain>=0?"#065F46":"#9F1239" }}>
                    {row.gain>=0?"+":"-"}${Math.abs(row.gain).toLocaleString()}
                  </td>
                  <td style={{ textAlign:"center", padding:"9px 10px", color:"#4B4A42" }}>
                    {row.daysHeld != null ? (
                      <div>
                        <div>{row.daysHeld}d</div>
                        {row.status==="STCG" && (
                          <div style={{ height:3, background:"#FDE68A", borderRadius:2, marginTop:3, width:"100%", position:"relative" }}>
                            <div style={{ width:`${(row.daysHeld/365)*100}%`, height:"100%", background:"#F59E0B", borderRadius:2 }} />
                          </div>
                        )}
                      </div>
                    ) : "—"}
                  </td>
                  <td style={{ textAlign:"center", padding:"9px 10px" }}>
                    {row.status==="LTCG" && <Pill tone="green">LTCG · 15% rate</Pill>}
                    {row.status==="STCG" && <Pill tone="amber">STCG · {row.daysToLT}d to long-term</Pill>}
                    {row.status==="LOSS" && <Pill tone="red">Unrealized loss</Pill>}
                  </td>
                  <td style={{ textAlign:"center", padding:"9px 10px" }}>
                    {row.action==="harvest" && (
                      <span style={{ fontSize:11, color:"#9F1239", fontWeight:600 }}>💡 Harvest → save ${row.save}</span>
                    )}
                    {row.action==="wait" && (
                      <span style={{ fontSize:11, color:"#78350F", fontWeight:600 }}>⏳ Wait {row.daysToLT}d → save ${row.save}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ marginTop:12, padding:"10px 12px", background:"#FFFBEB", border:"1px solid #FCD34D", borderRadius:8, fontSize:11, color:"#78350F", lineHeight:1.65 }}>
          <strong>⚠ Wash sale rule (30-day):</strong> If you harvest TLT losses, you cannot repurchase a substantially identical security within 30 days.
          Consider replacing TLT with VGLT or BLV to maintain duration exposure while locking in the loss.
          Same logic applies to JNJ — a healthcare ETF like XLV preserves sector exposure without triggering wash sale.
        </div>
      </Card>
    </div>
  );
}

// ── Tab: What Next ────────────────────────────────────────────────────────────

function ActionsTab() {
  const typeMap = {
    earnings:{ bg:"#EFF6FF", fg:"#1E40AF", label:"Earnings" },
    dividend:{ bg:"#ECFDF5", fg:"#065F46", label:"Dividend" },
    macro:   { bg:"#FFF1F2", fg:"#9F1239", label:"Macro"    },
    expiry:  { bg:"#F5F3FF", fg:"#4C1D95", label:"Expiry"   },
    tax:     { bg:"#FFFBEB", fg:"#78350F", label:"Tax"      },
    income:  { bg:"#F0FDF4", fg:"#065F46", label:"Income"   },
  };
  const impactColor = { high:"#DC2626", med:"#D97706", low:"#B0AFA8" };

  const nudges = [
    { accent:"#D97706", icon:"💵", title:"Idle cash opportunity", body:"$12,500 in SPAXX at 5.02%. As Fed pivots, money market yields will compress. Consider locking in yield via a 6-month T-bill (5.28% current) or deploying into equities if your time horizon allows.", sub:"7% of portfolio in cash — $12,500" },
    { accent:"#DC2626", icon:"📊", title:"Tech sector drift alert", body:"Technology is 42% of portfolio vs. your historical 30–35% target. NVDA's 207% gain created this drift organically — no panic needed, but review whether this concentration level matches your risk tolerance heading into earnings season.", sub:"+12 pp above stated target weight" },
    { accent:"#5B21B6", icon:"📉", title:"TLT review: hold or harvest?", body:"iShares 20+ Year Treasury is down 19% (-$2,050). If your Fed rate thesis has changed — or if you need long duration exposure to persist — consider rotating into intermediate-term bonds (IEF) to reduce rate sensitivity while maintaining fixed income allocation.", sub:"$308 tax saving available if exited now" },
    { accent:"#065F46", icon:"🏦", title:"Treasury bond maturity plan", body:"Your 4.5% Treasury matures Aug 2026. $225 coupon arrives Aug 15 (ordinary income). With current 2-year T-note yield at 5.1%, reinvestment into shorter duration could add yield and reduce risk as you approach the maturity date.", sub:"Coupon: $225 · Matures: Aug 15 2026" },
  ];

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        {nudges.map(n => (
          <Card key={n.title} accent={n.accent}>
            <div style={{ fontSize:13, fontWeight:600, marginBottom:6 }}>{n.icon} {n.title}</div>
            <div style={{ fontSize:12, color:"#4B4A42", lineHeight:1.65 }}>{n.body}</div>
            <div style={{ marginTop:8, fontSize:11, color:"#B0AFA8" }}>{n.sub}</div>
          </Card>
        ))}
      </div>

      <Card>
        <SecTitle sub="Events tied to your current holdings in the next 90 days">Upcoming events radar</SecTitle>
        <div style={{ display:"flex", flexDirection:"column" }}>
          {events.map((ev,i) => {
            const ts = typeMap[ev.type] || typeMap.earnings;
            return (
              <div key={i} style={{ display:"flex", gap:14, padding:"11px 0", borderBottom:i<events.length-1?"1px solid #F5F3ED":"none", alignItems:"flex-start" }}>
                <div style={{ width:48, flexShrink:0, textAlign:"center" }}>
                  <div style={{ fontSize:12, fontWeight:700, color:"#19180F", lineHeight:1.2 }}>{ev.date}</div>
                  <div style={{ width:8, height:8, borderRadius:"50%", background:impactColor[ev.impact], margin:"4px auto 0" }} />
                </div>
                <div style={{ flexShrink:0, paddingTop:1 }}>
                  <span style={{ background:ts.bg, color:ts.fg, fontSize:10, fontWeight:600, padding:"2px 7px", borderRadius:4 }}>{ts.label}</span>
                  <span style={{ fontSize:11, color:"#8C8B83", marginLeft:6, fontWeight:500 }}>{ev.ticker}</span>
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:12, fontWeight:600, color:"#19180F" }}>{ev.desc}</div>
                  <div style={{ fontSize:11, color:"#6E6D65", marginTop:2, lineHeight:1.5 }}>{ev.note}</div>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop:10, display:"flex", gap:14, fontSize:11, color:"#8C8B83" }}>
          {[["#DC2626","High impact"],["#D97706","Medium"],["#B0AFA8","Low"]].map(([c,l])=>(
            <div key={l} style={{ display:"flex", alignItems:"center", gap:5 }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background:c }} />{l}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

const TABS = [
  { id:"digest",      label:"AI Digest"    },
  { id:"attribution", label:"Why"          },
  { id:"health",      label:"Health"       },
  { id:"tax",         label:"Tax"          },
  { id:"actions",     label:"What Next"    },
];

export default function PortfolioDashboard() {
  const [tab, setTab] = useState("digest");

  return (
    <div style={{ fontFamily:'-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', background:"#F7F5F0", minHeight:"100vh", color:"#19180F" }}>
      {/* Header */}
      <div style={{ background:"#FFFFFF", borderBottom:"1px solid #E8E6E1", padding:"16px 24px" }}>
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", flexWrap:"wrap", gap:14 }}>
          <div>
            <div style={{ fontSize:11, color:"#8C8B83", marginBottom:3, letterSpacing:"0.05em", textTransform:"uppercase" }}>Alex Chen · Individual Brokerage</div>
            <div style={{ fontSize:30, fontWeight:700, letterSpacing:"-0.025em", lineHeight:1 }}>$171,420</div>
            <div style={{ fontSize:13, color:"#065F46", marginTop:4, fontWeight:500 }}>+$33,043 total gain (+23.9% since inception · May 2021)</div>
          </div>
          <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
            {[
              { label:"Portfolio YTD", val:"+14.2%", tone:"green"  },
              { label:"S&P 500 YTD",   val:"+18.7%", tone:"gray"   },
              { label:"3yr gap",       val:"−5.9 pp",tone:"red"    },
            ].map(m => {
              const bg = m.tone==="green"?"#ECFDF5":m.tone==="red"?"#FFF1F2":"#F7F5F0";
              const fg = m.tone==="green"?"#065F46":m.tone==="red"?"#9F1239":"#19180F";
              const bd = m.tone==="green"?"#A7F3D0":m.tone==="red"?"#FECDD3":"#E8E6E1";
              return (
                <div key={m.label} style={{ background:bg, border:`1px solid ${bd}`, borderRadius:10, padding:"10px 16px", textAlign:"center" }}>
                  <div style={{ fontSize:11, color:m.tone==="gray"?"#8C8B83":fg, marginBottom:3 }}>{m.label}</div>
                  <div style={{ fontSize:22, fontWeight:700, color:fg, letterSpacing:"-0.02em" }}>{m.val}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Asset type summary bar */}
      <div style={{ background:"#FFFFFF", borderBottom:"1px solid #E8E6E1", padding:"10px 24px", display:"flex", gap:20, overflowX:"auto" }}>
        {[
          { label:"6 Stocks",       val:"$57,385",  pct:"33.5%", c:"#3B7DEF" },
          { label:"4 ETFs",         val:"$57,330",  pct:"33.4%", c:"#7C3AED" },
          { label:"2 Mutual Funds", val:"$33,600",  pct:"19.6%", c:"#0891B2" },
          { label:"1 Money Market", val:"$12,500",  pct:"7.3%",  c:"#059669" },
          { label:"1 Treasury Bond",val:"$9,765",   pct:"5.7%",  c:"#D97706" },
        ].map(a => (
          <div key={a.label} style={{ display:"flex", alignItems:"center", gap:8, flexShrink:0 }}>
            <div style={{ width:8, height:8, borderRadius:"50%", background:a.c }} />
            <span style={{ fontSize:12, color:"#4B4A42", fontWeight:500 }}>{a.label}</span>
            <span style={{ fontSize:12, color:"#8C8B83" }}>{a.val}</span>
            <span style={{ fontSize:11, color:a.c, fontWeight:600 }}>{a.pct}</span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ background:"#FFFFFF", borderBottom:"1px solid #E8E6E1", padding:"0 24px", display:"flex", gap:0 }}>
        {TABS.map(t => (
          <button key={t.id} onClick={()=>setTab(t.id)} style={{
            padding:"12px 20px", fontSize:13, fontWeight:500, background:"none", border:"none",
            borderBottom:tab===t.id?"2.5px solid #3B7DEF":"2.5px solid transparent",
            color:tab===t.id?"#1D62CC":"#8C8B83", cursor:"pointer", transition:"all 0.12s",
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding:"20px 24px", maxWidth:860, margin:"0 auto" }}>
        {tab==="digest"      && <DigestTab />}
        {tab==="attribution" && <AttributionTab />}
        {tab==="health"      && <HealthTab />}
        {tab==="tax"         && <TaxTab />}
        {tab==="actions"     && <ActionsTab />}
      </div>
    </div>
  );
}
