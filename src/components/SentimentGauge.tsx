"use client";
import { useEffect, useState, useRef } from "react";

interface SentimentGaugeProps {
    value: number; // -1 to 1
}

export default function SentimentGauge({ value }: SentimentGaugeProps) {
    const [animatedValue, setAnimatedValue] = useState(0);
    const requestRef = useRef<number>();

    useEffect(() => {
        const startTime = Date.now();
        const duration = 1500;

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
            setAnimatedValue(value * eased);

            if (progress < 1) {
                requestRef.current = requestAnimationFrame(animate);
            }
        };

        requestRef.current = requestAnimationFrame(animate);
        return () => {
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
        };
    }, [value]);

    const normalizedValue = (animatedValue + 1) / 2;
    const rotation = normalizedValue * 180 - 90;

    const getColor = () => {
        if (animatedValue > 0.3) return "#10b981";
        if (animatedValue < -0.3) return "#ef4444";
        return "#f59e0b";
    };

    const getLabel = () => {
        if (value > 0.5) return "Very Positive";
        if (value > 0.2) return "Positive";
        if (value > -0.2) return "Neutral";
        if (value > -0.5) return "Negative";
        return "Very Negative";
    };

    const strokeDasharray = normalizedValue * 251;

    return (
        <div className="flex flex-col items-center py-4">
            <svg viewBox="0 0 200 120" className="w-full max-w-[280px]">
                <defs>
                    {/* Gradient for the arc */}
                    <linearGradient id="arcGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#ef4444" />
                        <stop offset="50%" stopColor="#f59e0b" />
                        <stop offset="100%" stopColor="#10b981" />
                    </linearGradient>
                    {/* Glow filter */}
                    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                    {/* Needle glow */}
                    <filter id="needleGlow" x="-100%" y="-100%" width="300%" height="300%">
                        <feGaussianBlur stdDeviation="4" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                {/* Background track */}
                <path
                    d="M 20 100 A 80 80 0 0 1 180 100"
                    fill="none"
                    stroke="rgba(255,255,255,0.05)"
                    strokeWidth="16"
                    strokeLinecap="round"
                />

                {/* Colored progress arc */}
                <path
                    d="M 20 100 A 80 80 0 0 1 180 100"
                    fill="none"
                    stroke="url(#arcGradient)"
                    strokeWidth="16"
                    strokeLinecap="round"
                    strokeDasharray={`${strokeDasharray} 251`}
                    filter="url(#glow)"
                    style={{ transition: 'stroke-dasharray 0.1s ease-out' }}
                />

                {/* Tick marks */}
                {[-1, -0.5, 0, 0.5, 1].map((tick, i) => {
                    const tickAngle = ((tick + 1) / 2) * Math.PI;
                    const x1 = 100 - Math.cos(tickAngle) * 65;
                    const y1 = 100 - Math.sin(tickAngle) * 65;
                    const x2 = 100 - Math.cos(tickAngle) * 72;
                    const y2 = 100 - Math.sin(tickAngle) * 72;
                    return (
                        <line
                            key={i}
                            x1={x1} y1={y1} x2={x2} y2={y2}
                            stroke="rgba(255,255,255,0.3)"
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    );
                })}

                {/* Needle */}
                <g
                    transform={`rotate(${rotation}, 100, 100)`}
                    filter="url(#needleGlow)"
                >
                    <line
                        x1="100" y1="100" x2="100" y2="35"
                        stroke={getColor()}
                        strokeWidth="4"
                        strokeLinecap="round"
                    />
                    <circle cx="100" cy="100" r="10" fill={getColor()} />
                    <circle cx="100" cy="100" r="6" fill="#0c0c10" />
                </g>
            </svg>

            {/* Value display */}
            <div className="text-center mt-4">
                <p
                    className="text-4xl font-bold tracking-tight"
                    style={{ color: getColor() }}
                >
                    {animatedValue >= 0 ? "+" : ""}{animatedValue.toFixed(2)}
                </p>
                <p className="text-text-muted text-sm mt-1">{getLabel()}</p>
            </div>

            {/* Scale labels */}
            <div className="flex justify-between w-full max-w-[280px] mt-2 px-4">
                <span className="text-xs text-sentiment-negative">-1.0</span>
                <span className="text-xs text-sentiment-neutral">0</span>
                <span className="text-xs text-sentiment-positive">+1.0</span>
            </div>
        </div>
    );
}
