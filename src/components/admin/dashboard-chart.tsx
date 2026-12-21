"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface ContentChartDatum {
  category: string;
  Published: number;
  Draft: number;
  Archived: number;
}

export function DashboardContentChart({ data }: { data: ContentChartDatum[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#303239" vertical={false} />
          <XAxis
            dataKey="category"
            stroke="#A3A6AC"
            tick={{ fill: "#A3A6AC", fontSize: 12 }}
            axisLine={{ stroke: "#303239" }}
          />
          <YAxis
            allowDecimals={false}
            stroke="#A3A6AC"
            tick={{ fill: "#A3A6AC", fontSize: 12 }}
            axisLine={{ stroke: "#303239" }}
          />
          <Tooltip
            cursor={{ fill: "rgba(197, 243, 107, 0.06)" }}
            contentStyle={{
              backgroundColor: "#17191D",
              border: "1px solid #303239",
              color: "#F2F0E9",
              fontSize: "12px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px", color: "#A3A6AC" }} />
          <Bar dataKey="Published" fill="#C5F36B" radius={[2, 2, 0, 0]} />
          <Bar dataKey="Draft" fill="#8293A6" radius={[2, 2, 0, 0]} />
          <Bar dataKey="Archived" fill="#4B505C" radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}