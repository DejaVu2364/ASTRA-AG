"use client";
import { useEffect, useState } from "react";

interface Threat {
    id: number;
    topic: string;
    ratio: number;
    active: boolean;
}

interface ThreatRadarProps {
    threats: Threat[];
}

export default function ThreatRadar({ threats }: ThreatRadarProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <div className="relative w-full aspect-square max-w-[280px] mx-auto">
            <svg viewBox="0 0 200 200" className="w-full h-full">
                <defs>
                    {/* Radar gradient */}
                    <radialGradient id="radarGradient" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="rgba(99, 102, 241, 0.1)" />
                        <stop offset="100%" stopColor="transparent" />
                    </radialGradient>
                    {/* Threat glow */}
                    <filter id="threatGlow" x="-100%" y="-100%" width="300%" height="300%">
                        <feGaussianBlur stdDeviation="3" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                    {/* Center glow */}
                    <filter id="centerGlow" x="-100%" y="-100%" width="300%" height="300%">
                        <feGaussianBlur stdDeviation="6" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                {/* Background fill */}
                <circle cx="100" cy="100" r="90" fill="url(#radarGradient)" />

                {/* Concentric circles */}
                {[0.25, 0.5, 0.75, 1].map((scale, i) => (
                    <circle
                        key={i}
                        cx="100" cy="100"
                        r={80 * scale}
                        fill="none"
                        stroke="rgba(255,255,255,0.06)"
                        strokeWidth="1"
                    />
                ))}

                {/* Cross lines */}
                <line x1="100" y1="20" x2="100" y2="180" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                <line x1="20" y1="100" x2="180" y2="100" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                <line x1="38" y1="38" x2="162" y2="162" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                <line x1="162" y1="38" x2="38" y2="162" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

                {/* Sweep line animation */}
                {mounted && (
                    <line
                        x1="100" y1="100" x2="100" y2="20"
                        stroke="rgba(99, 102, 241, 0.5)"
                        strokeWidth="2"
                        strokeLinecap="round"
                        style={{
                            transformOrigin: '100px 100px',
                            animation: 'sweep 4s linear infinite',
                        }}
                    />
                )}

                {/* Threat points */}
                {threats.map((threat, index) => {
                    const angle = (index / threats.length) * 2 * Math.PI - Math.PI / 2;
                    const distance = 20 + threat.ratio * 55;
                    const x = 100 + Math.cos(angle) * distance;
                    const y = 100 + Math.sin(angle) * distance;

                    return (
                        <g key={threat.id} filter={threat.active ? "url(#threatGlow)" : undefined}>
                            {/* Pulse ring for active threats */}
                            {threat.active && mounted && (
                                <circle
                                    cx={x} cy={y} r="12"
                                    fill="none"
                                    stroke="rgba(239, 68, 68, 0.5)"
                                    strokeWidth="2"
                                    style={{
                                        animation: 'pulse-ring 2s ease-out infinite',
                                        transformOrigin: `${x}px ${y}px`,
                                    }}
                                />
                            )}
                            {/* Threat dot */}
                            <circle
                                cx={x} cy={y}
                                r={threat.active ? 6 : 4}
                                fill={threat.active ? "#ef4444" : "#f59e0b"}
                                style={{
                                    opacity: mounted ? 1 : 0,
                                    transition: 'opacity 0.5s ease',
                                }}
                            />
                        </g>
                    );
                })}

                {/* Center point */}
                <circle
                    cx="100" cy="100" r="8"
                    fill="#6366f1"
                    filter="url(#centerGlow)"
                />
                <circle cx="100" cy="100" r="4" fill="#0c0c10" />
            </svg>

            {/* Threat labels */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="absolute -bottom-8 left-0 right-0 flex justify-center gap-4">
                    {threats.map((t) => (
                        <div
                            key={t.id}
                            className={`flex items-center gap-1.5 text-xs ${t.active ? 'text-accent-rose' : 'text-text-muted'}`}
                        >
                            <span className={`w-2 h-2 rounded-full ${t.active ? 'bg-accent-rose animate-pulse' : 'bg-accent-amber'}`} />
                            {t.topic}
                        </div>
                    ))}
                </div>
            </div>

            <style jsx>{`
        @keyframes sweep {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulse-ring {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(2); opacity: 0; }
        }
      `}</style>
        </div>
    );
}
