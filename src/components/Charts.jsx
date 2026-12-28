"use client";

import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

const COLORS = ["#0b6b4f", "#f5b942", "#2563eb", "#dc2626", "#7c3aed", "#0891b2", "#db2777", "#65a30d"];

export function TrendChart({ title, data, dataKey = "count", color = "#0b6b4f" }) {
  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm p-5">
      <h3 className="font-extrabold mb-4">{title}</h3>
      {data?.length ? (
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.35} />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={3} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <p className="opacity-60 py-16 text-center">No data yet — activity will chart here.</p>
      )}
    </div>
  );
}

export function CategoryBarChart({ title, data }) {
  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm p-5">
      <h3 className="font-extrabold mb-4">{title}</h3>
      {data?.length ? (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.35} />
            <XAxis dataKey="category" tick={{ fontSize: 11 }} interval={0} angle={-18} textAnchor="end" height={55} />
            <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" radius={[8, 8, 0, 0]}>
              {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <p className="opacity-60 py-16 text-center">No category data yet.</p>
      )}
    </div>
  );
}

export function StatusPieChart({ title, data }) {
  const rows = Object.entries(data || {})
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value }));
  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm p-5">
      <h3 className="font-extrabold mb-4">{title}</h3>
      {rows.length ? (
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie data={rows} dataKey="value" nameKey="name" outerRadius={88} label>
              {rows.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      ) : (
        <p className="opacity-60 py-16 text-center">No status data yet.</p>
      )}
    </div>
  );
}
