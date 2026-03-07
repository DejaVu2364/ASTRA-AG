"use client";
import { BarChart, Bar, XAxis, YAxis, Cell, ResponsiveContainer, Tooltip, ReferenceLine } from "recharts";

interface TopicData {
    topic: string;
    sentiment: number;
}

interface TopicChartProps {
    data: TopicData[];
}

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        const color = data.sentiment > 0.3 ? "#10b981" : data.sentiment < -0.3 ? "#ef4444" : "#f59e0b";
        return (
            <div className="glass-card p-3 border border-border-subtle">
                <p className="text-sm font-medium mb-1">{data.topic}</p>
                <p className="text-lg font-bold" style={{ color }}>
                    {data.sentiment >= 0 ? "+" : ""}{data.sentiment.toFixed(2)}
                </p>
            </div>
        );
    }
    return null;
};

export default function TopicChart({ data }: TopicChartProps) {
    const getColor = (sentiment: number) => {
        if (sentiment > 0.3) return "#10b981";
        if (sentiment < -0.3) return "#ef4444";
        return "#f59e0b";
    };

    const getGradientId = (sentiment: number) => {
        if (sentiment > 0.3) return "url(#positiveGradient)";
        if (sentiment < -0.3) return "url(#negativeGradient)";
        return "url(#neutralGradient)";
    };

    const sortedData = [...data].sort((a, b) => b.sentiment - a.sentiment);

    return (
        <div className="w-full">
            <ResponsiveContainer width="100%" height={350}>
                <BarChart
                    data={sortedData}
                    layout="vertical"
                    margin={{ left: 10, right: 30, top: 10, bottom: 10 }}
                    barSize={24}
                >
                    <defs>
                        <linearGradient id="positiveGradient" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#10b981" stopOpacity={0.8} />
                            <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.9} />
                        </linearGradient>
                        <linearGradient id="negativeGradient" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#ef4444" stopOpacity={0.8} />
                            <stop offset="100%" stopColor="#f43f5e" stopOpacity={0.9} />
                        </linearGradient>
                        <linearGradient id="neutralGradient" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.8} />
                            <stop offset="100%" stopColor="#eab308" stopOpacity={0.9} />
                        </linearGradient>
                    </defs>

                    <XAxis
                        type="number"
                        domain={[-1, 1]}
                        tickFormatter={(v) => (v >= 0 ? `+${v}` : `${v}`)}
                        stroke="#475569"
                        fontSize={11}
                        tickLine={false}
                        axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                    />
                    <YAxis
                        type="category"
                        dataKey="topic"
                        stroke="#475569"
                        fontSize={12}
                        width={110}
                        tickLine={false}
                        axisLine={false}
                    />

                    <ReferenceLine x={0} stroke="rgba(255,255,255,0.2)" strokeWidth={1} />

                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />

                    <Bar
                        dataKey="sentiment"
                        radius={[4, 4, 4, 4]}
                        animationDuration={1200}
                        animationEasing="ease-out"
                    >
                        {sortedData.map((entry, index) => (
                            <Cell
                                key={`cell-${index}`}
                                fill={getGradientId(entry.sentiment)}
                                style={{
                                    filter: 'drop-shadow(0 0 8px rgba(0,0,0,0.3))',
                                }}
                            />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>

            {/* Legend */}
            <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-sm bg-gradient-to-r from-accent-emerald to-accent-cyan" />
                    <span className="text-xs text-text-muted">Positive (&gt;0.3)</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-sm bg-gradient-to-r from-accent-amber to-yellow-500" />
                    <span className="text-xs text-text-muted">Neutral</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-sm bg-gradient-to-r from-accent-rose to-red-500" />
                    <span className="text-xs text-text-muted">Negative (&lt;-0.3)</span>
                </div>
            </div>
        </div>
    );
}
