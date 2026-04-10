import { useState, useEffect, useRef } from "react";

interface Summary {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  totalRecords: number;
}

interface StatsCardsProps {
  summary?: Summary | null;
}

const fmtInr = (v: number) => "₹" + Math.round(Math.abs(v)).toLocaleString("en-IN");
const fmtCount = (v: number) => Math.round(Math.abs(v)).toLocaleString("en-IN");

function seededPts(seed: number, n = 7): number[] {
  let s = seed;
  return Array.from({ length: n }, () => {
    s = (s * 9301 + 49297) % 233280;
    return 30 + (s / 233280) * 70;
  });
}

function Sparkline({
  pts, color, width = 100, height = 48,
}: {
  pts: number[]; color: string; width?: number; height?: number;
}) {
  const id = useRef("g" + Math.random().toString(36).slice(2)).current;
  const xs = pts.map((_, i) => (i / (pts.length - 1)) * width);
  const min = Math.min(...pts), max = Math.max(...pts), range = max - min || 1;
  const ys = pts.map((v) => height - 4 - ((v - min) / range) * (height - 10));

  let d = `M${xs[0]},${ys[0]}`;
  for (let i = 1; i < xs.length; i++) {
    const cx = (xs[i - 1] + xs[i]) / 2;
    d += ` C${cx},${ys[i - 1]} ${cx},${ys[i]} ${xs[i]},${ys[i]}`;
  }
  const lx = xs[xs.length - 1], ly = ys[ys.length - 1];

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none" style={{ display: "block" }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.3} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`${d} L${lx},${height} L0,${height} Z`} fill={`url(#${id})`} />
      <path d={d} stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={lx} cy={ly} r={3} fill={color} opacity={0.9} />
    </svg>
  );
}

function useCountUp(target: number, delay = 0, dur = 1200, start = false) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!start) return;
    const t = setTimeout(() => {
      let t0: number | null = null;
      const step = (ts: number) => {
        if (!t0) t0 = ts;
        const p = Math.min((ts - t0) / dur, 1);
        const e = 1 - Math.pow(1 - p, 4);
        setVal(e * target);
        if (p < 1) requestAnimationFrame(step);
        else setVal(target);
      };
      requestAnimationFrame(step);
    }, delay);
    return () => clearTimeout(t);
  }, [target, delay, dur, start]);
  return val;
}

interface SummaryCardConfig {
  label: string;
  value: number;
  color: string;
  seed: number;
  index: number;
  animate: boolean;
  badge: string;
  sub: string;
  valueFormat?: "inr" | "count";
}

function SummaryCard({ label, value, color, seed, index, animate, badge, sub, valueFormat = "inr" }: SummaryCardConfig) {
  const pts = seededPts(seed);
  const val = useCountUp(value, 80 + index * 80, 1200, animate);
  const delay = `${index * 0.07}s`;
  const isNegative = badge.startsWith("↓");

  return (
    <div style={{
      background: "#fff",
      borderRadius: 18,
      padding: "18px 18px 0",
      overflow: "hidden",
      boxShadow: "0 1px 8px rgba(0,0,0,0.07)",
      border: "1px solid #f0f0f0",
      display: "flex",
      flexDirection: "column",
      gap: 2,
      opacity: animate ? 1 : 0,
      transform: animate ? "translateY(0)" : "translateY(12px)",
      transition: `opacity 0.4s ease ${delay}, transform 0.4s ease ${delay}`,
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 15, fontWeight: 800, color: "#000" }}>{label}</span>
        <span style={{
          fontSize: 10, fontWeight: 700,
          color: isNegative ? "#f87171" : color,
          background: isNegative ? "#fef2f2" : `${color}18`,
          borderRadius: 999, padding: "2px 7px",
        }}>
          {badge}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 6 }}>
        <div style={{
          fontSize: 26, fontWeight: 800, color: "#111827",
          letterSpacing: "-0.04em", lineHeight: 1.15, whiteSpace: "nowrap",
        }}>
          {valueFormat === "count" ? fmtCount(val) : fmtInr(val)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Sparkline pts={pts} color={color} />
        </div>
      </div>
      <div style={{ padding: "8px 0 14px" }}>
        <span style={{ fontSize: 11, color: "#d1d5db" }}>{sub}</span>
      </div>
    </div>
  );
}

export default function StatsCards({ summary }: StatsCardsProps) {
  const [animate, setAnimate] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setAnimate(true), 120);
    return () => clearTimeout(t);
  }, []);

  if (!summary) return null;

  return (
    <div style={{ fontFamily: "'Inter', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 14 }}>
        <SummaryCard
          label="Net Balance"
          value={summary.netBalance}
          color="#6C8EEF"
          seed={7}
          index={0}
          animate={animate}
          badge="↑ +6.7%"
          sub="compared to last month"
        />
        <SummaryCard
          label="Total Income"
          value={summary.totalIncome}
          color="#3ecfb2"
          seed={13}
          index={1}
          animate={animate}
          badge="↑ +9.8%"
          sub="compared to last month"
        />
        <SummaryCard
          label="Total Expenses"
          value={summary.totalExpenses}
          color="#f87171"
          seed={21}
          index={2}
          animate={animate}
          badge="↓ -8.6%"
          sub="compared to last month"
        />
        <SummaryCard
          label="Total Records"
          value={summary.totalRecords}
          color="#fbbf24"
          seed={31}
          index={3}
          animate={animate}
          badge="all time"
          sub="financial entries logged"
          valueFormat="count"
        />
      </div>
    </div>
  );
}
