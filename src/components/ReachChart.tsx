"use client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface ReachChartProps {
    data: { topic: string; reach: number; engagement: number }[];
}

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        const color = data.engagement > 0 ? "#10b981" : data.engagement < 0 ? "#ef4444" : "#f59e0b";
        return (
            <div className="glass-card p-3 border border-border-subtle">
                <p className="text-sm font-medium mb-1">{data.topic}</p>
                <p className="text-xs text-text-muted">Reach: {data.reach.toLocaleString()}</p>
                <p className="text-sm font-bold" style={{ color }}>
                    Sentiment: {data.engagement >= 0 ? "+" : ""}{data.engagement.toFixed(2)}
                </p>
            </div>
        );
    }
    return null;
};

export default function ReachChart({ data }: ReachChartProps) {
    const getColor = (engagement: number) => {
        if (engagement > 0.3) return "#10b981";
        if (engagement < -0.3) return "#ef4444";
        return "#f59e0b";
    };

    return (
        <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                    <linearGradient id="reachGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity={0.8} />
                        <stop offset="100%" stopColor="#6366f1" stopOpacity={0.2} />
                    </linearGradient>
                </defs>
                <XAxis
                    dataKey="topic"
                    stroke="#475569"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    angle={-30}
                    textAnchor="end"
                    height={60}
                />
                <YAxis
                    stroke="#475569"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar
                    dataKey="reach"
                    radius={[6, 6, 0, 0]}
                    animationDuration={1200}
                >
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={getColor(entry.engagement)} />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
}
