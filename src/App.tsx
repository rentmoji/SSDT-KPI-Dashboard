import React, { useEffect, useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { motion } from "framer-motion";
import "./App.css";

type KPI = { name: string; value: number }[];
type Range = "weekly" | "monthly";
const fmtUSD = (v: number) => `$${v.toLocaleString()}`;
const fmtPct = (v: number) => `${v.toFixed(0)}%`;

const WEEKLY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHLY_LABELS = ["Week 1", "Week 2", "Week 3", "Week 4"];
const gen = (labels: string[], base: number, spread: number): KPI =>
  labels.map((name) => ({
    name,
    value: base + Math.floor(Math.random() * spread),
  }));
const buildKpiData = (bw: number, sw: number, bm: number, sm: number) => ({
  weekly: () => gen(WEEKLY_LABELS, bw, sw),
  monthly: () => gen(MONTHLY_LABELS, bm, sm),
});

const Card: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <motion.div className="card" whileHover={{ scale: 1.02 }}>
    <h3>{title}</h3>
    {children}
  </motion.div>
);

function getComputedStyleColor(input: string) {
  if (!input.startsWith("var(")) return input;
  const varName = input.slice(4, -1).trim();
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim();
  return value || "#1e88e5";
}

const LineCard: React.FC<{
  title: string;
  data: KPI;
  color?: string;
  yTickFmt?: (v: number) => string;
}> = ({ title, data, color = "var(--bvc-info)", yTickFmt }) => (
  <Card title={title}>
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data}>
        <XAxis dataKey="name" />
        <YAxis tickFormatter={yTickFmt} />
        <Tooltip formatter={(v: number) => (yTickFmt ? yTickFmt(v) : v)} />
        <Line
          type="monotone"
          dataKey="value"
          stroke={getComputedStyleColor(color)}
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  </Card>
);

const BarCard: React.FC<{
  title: string;
  data: KPI;
  color?: string;
  yTickFmt?: (v: number) => string;
}> = ({ title, data, color = "var(--bvc-secondary)", yTickFmt }) => (
  <Card title={title}>
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data}>
        <XAxis dataKey="name" />
        <YAxis tickFormatter={yTickFmt} />
        <Tooltip formatter={(v: number) => (yTickFmt ? yTickFmt(v) : v)} />
        <Bar dataKey="value" fill={getComputedStyleColor(color)} />
      </BarChart>
    </ResponsiveContainer>
  </Card>
);

const Toggle: React.FC<{ value: Range; onChange: (r: Range) => void }> = ({
  value,
  onChange,
}) => (
  <div className="toggle-inner">
    {(["weekly", "monthly"] as Range[]).map((label) => (
      <button
        key={label}
        onClick={() => onChange(label)}
        className={"toggle-btn" + (value === label ? " active" : "")}
      >
        {label === "weekly" ? "Weekly" : "Monthly"}
      </button>
    ))}
  </div>
);

const SectionHeader: React.FC<{
  label: string;
  kind: "reach" | "revenue" | "ops";
}> = ({ label, kind }) => (
  <h2 className="section-heading">
    <span className={`badge badge-${kind}`}></span>
    <span>{label}</span>
  </h2>
);

export default function App() {
  const [range, setRange] = useState<Range>("weekly");
  const [seed, setSeed] = useState(0);

  const kpis = useMemo(
    () => ({
      youtube: buildKpiData(8000, 3000, 56000, 12000),
      socialReach: buildKpiData(4500, 3000, 18000, 8000),
      attendance: buildKpiData(450, 350, 2200, 1200),
      sponsorValue: buildKpiData(15000, 9000, 65000, 30000),
      merchSales: buildKpiData(120, 180, 900, 600),
      emailSubs: buildKpiData(120, 120, 700, 500),
      watchTime: buildKpiData(900, 350, 3800, 1200),
      vipCheckin: buildKpiData(3, 3, 3, 4),
      staffCoverage: buildKpiData(93, 7, 93, 7),
    }),
    []
  );

  const data = useMemo(
    () => ({
      youtube: kpis.youtube[range](),
      socialReach: kpis.socialReach[range](),
      attendance: kpis.attendance[range](),
      sponsorValue: kpis.sponsorValue[range](),
      merchSales: kpis.merchSales[range](),
      emailSubs: kpis.emailSubs[range](),
      watchTime: kpis.watchTime[range](),
      vipCheckin: kpis.vipCheckin[range](),
      staffCoverage: kpis.staffCoverage[range](),
    }),
    [kpis, range, seed]
  );

  useEffect(() => {
    const id = setInterval(() => setSeed((s) => s + 1), 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <div id="bvc-kpi" className="container">
      <style>{`
        #bvc-kpi .grid { display:grid !important; grid-template-columns:repeat(3,minmax(0,1fr)) !important; gap:16px !important; }
        @media (max-width:1024px){ #bvc-kpi .grid{ grid-template-columns:repeat(2,1fr) !important; } }
        @media (max-width:640px){ #bvc-kpi .grid{ grid-template-columns:1fr !important; } }
      `}</style>

      <div className="sticky-toggle">
        <Toggle value={range} onChange={setRange} />
      </div>

      <SectionHeader label="Digital Reach" kind="reach" />
      <div className="grid">
        <LineCard
          title="YouTube Views"
          data={data.youtube}
          color="var(--bvc-info)"
        />
        <BarCard
          title="Social Reach"
          data={data.socialReach}
          color="var(--bvc-success)"
        />
        <LineCard
          title="Event Attendance"
          data={data.attendance}
          color="var(--bvc-accent)"
        />
      </div>

      <SectionHeader label="Revenue & Growth" kind="revenue" />
      <div className="grid">
        <BarCard
          title="Sponsor Value ($)"
          data={data.sponsorValue}
          color="var(--bvc-secondary)"
          yTickFmt={fmtUSD}
        />
        <BarCard
          title="Merch Sales ($ est.)"
          data={data.merchSales}
          color="var(--bvc-accent)"
          yTickFmt={fmtUSD}
        />
        <LineCard
          title="Email Subscribers"
          data={data.emailSubs}
          color="var(--bvc-primary)"
        />
      </div>

      <SectionHeader label="Operations & Experience" kind="ops" />
      <div className="grid">
        <LineCard
          title="Avg Watch Time (s)"
          data={data.watchTime}
          color="var(--bvc-accent)"
        />
        <LineCard
          title="VIP Check-in (min)"
          data={data.vipCheckin}
          color="var(--bvc-muted)"
        />
        <LineCard
          title="Staff Coverage (%)"
          data={data.staffCoverage}
          color="var(--bvc-secondary)"
          yTickFmt={fmtPct}
        />
      </div>
    </div>
  );
}
