"use client";
import { useQuery } from "@tanstack/react-query";
import { useState, useRef, useEffect, useCallback } from "react";
import { Orbit } from "lucide-react";
import { fetchSummary, fetchComments, type TopicData } from "@/lib/api";
import { useAstra } from "@/lib/store";

/**
 * Narrative Galaxy — Force-directed topic visualization.
 * Topics are planets, posts are stars orbiting them.
 * Threat clusters glow red. Replaces static charts with something visceral.
 */

interface Planet {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    topic: string;
    sentiment: number;
    count: number;
    stars: Star[];
}

interface Star {
    angle: number;
    distance: number;
    speed: number;
    size: number;
    sentiment: number;
}

function getTopicColor(sentiment: number): string {
    if (sentiment > 0.3) return "#10b981";
    if (sentiment < -0.3) return "#ef4444";
    return "#f59e0b";
}

function getTopicGlow(sentiment: number): string {
    if (sentiment > 0.3) return "rgba(16, 185, 129, 0.4)";
    if (sentiment < -0.3) return "rgba(239, 68, 68, 0.5)";
    return "rgba(245, 158, 11, 0.3)";
}

export default function NarrativeGalaxy() {
    const { selectedMonth } = useAstra();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const animationRef = useRef<number>();
    const planetsRef = useRef<Planet[]>([]);
    const [hoveredPlanet, setHoveredPlanet] = useState<Planet | null>(null);
    const hoveredRef = useRef<Planet | null>(null);
    const mouseRef = useRef({ x: 0, y: 0 });

    const { data: summary } = useQuery({
        queryKey: ["summary", selectedMonth],
        queryFn: () => fetchSummary(selectedMonth),
    });

    const { data: commentsData } = useQuery({
        queryKey: ["comments-galaxy", selectedMonth],
        queryFn: () => fetchComments({ month: selectedMonth, limit: 100 }),
    });

    // Initialize planets from topic data
    useEffect(() => {
        if (!summary?.topTopics) return;

        const topics = summary.topTopics;
        const canvas = canvasRef.current;
        if (!canvas) return;

        const cx = canvas.width / 2;
        const cy = canvas.height / 2;

        planetsRef.current = topics.map((topic, i) => {
            const angle = (i / topics.length) * Math.PI * 2;
            const orbitRadius = 120 + Math.random() * 100;
            const starCount = Math.min(topic.count, 20);

            return {
                x: cx + Math.cos(angle) * orbitRadius,
                y: cy + Math.sin(angle) * orbitRadius,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.3,
                radius: Math.max(16, Math.min(40, topic.count * 2)),
                topic: topic.topic,
                sentiment: topic.sentiment,
                count: topic.count,
                stars: Array.from({ length: starCount }, () => ({
                    angle: Math.random() * Math.PI * 2,
                    distance: 30 + Math.random() * 40,
                    speed: 0.005 + Math.random() * 0.015,
                    size: 1 + Math.random() * 2,
                    sentiment: topic.sentiment + (Math.random() - 0.5) * 0.5,
                })),
            };
        });
    }, [summary]);

    // Animation loop
    const animate = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const w = canvas.width;
        const h = canvas.height;
        const cx = w / 2;
        const cy = h / 2;

        // Clear
        ctx.fillStyle = "#030305";
        ctx.fillRect(0, 0, w, h);

        // Draw subtle grid
        ctx.strokeStyle = "rgba(255,255,255,0.02)";
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 40) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
        }
        for (let y = 0; y < h; y += 40) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
        }

        // Center glow
        const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, 200);
        gradient.addColorStop(0, "rgba(99, 102, 241, 0.08)");
        gradient.addColorStop(1, "transparent");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);

        const planets = planetsRef.current;

        // Draw connections between nearby planets
        for (let i = 0; i < planets.length; i++) {
            for (let j = i + 1; j < planets.length; j++) {
                const dx = planets[j].x - planets[i].x;
                const dy = planets[j].y - planets[i].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 200) {
                    const opacity = (1 - dist / 200) * 0.15;
                    ctx.strokeStyle = `rgba(99,102,241,${opacity})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(planets[i].x, planets[i].y);
                    ctx.lineTo(planets[j].x, planets[j].y);
                    ctx.stroke();
                }
            }
        }

        // Update and draw each planet
        let hovered: Planet | null = null;

        planets.forEach((planet) => {
            // Gentle gravitational pull toward center
            const dx = cx - planet.x;
            const dy = cy - planet.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            planet.vx += (dx / dist) * 0.02;
            planet.vy += (dy / dist) * 0.02;

            // Damping
            planet.vx *= 0.98;
            planet.vy *= 0.98;

            // Update position
            planet.x += planet.vx;
            planet.y += planet.vy;

            const color = getTopicColor(planet.sentiment);
            const glow = getTopicGlow(planet.sentiment);

            // Planet glow
            const glowGrad = ctx.createRadialGradient(
                planet.x, planet.y, 0,
                planet.x, planet.y, planet.radius * 2
            );
            glowGrad.addColorStop(0, glow);
            glowGrad.addColorStop(1, "transparent");
            ctx.fillStyle = glowGrad;
            ctx.beginPath();
            ctx.arc(planet.x, planet.y, planet.radius * 2, 0, Math.PI * 2);
            ctx.fill();

            // Planet body
            const bodyGrad = ctx.createRadialGradient(
                planet.x - planet.radius * 0.3, planet.y - planet.radius * 0.3, 0,
                planet.x, planet.y, planet.radius
            );
            bodyGrad.addColorStop(0, color);
            bodyGrad.addColorStop(1, color + "66");
            ctx.fillStyle = bodyGrad;
            ctx.beginPath();
            ctx.arc(planet.x, planet.y, planet.radius, 0, Math.PI * 2);
            ctx.fill();

            // Planet border
            ctx.strokeStyle = color + "88";
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Label
            ctx.fillStyle = "#f8fafc";
            ctx.font = "11px Inter, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(planet.topic, planet.x, planet.y + planet.radius + 16);

            // Count
            ctx.fillStyle = "#64748b";
            ctx.font = "bold 12px JetBrains Mono, monospace";
            ctx.fillText(String(planet.count), planet.x, planet.y + 4);

            // Orbiting stars
            planet.stars.forEach((star) => {
                star.angle += star.speed;
                const sx = planet.x + Math.cos(star.angle) * star.distance;
                const sy = planet.y + Math.sin(star.angle) * star.distance;
                const starColor = star.sentiment > 0 ? "#10b981" : star.sentiment < -0.3 ? "#ef4444" : "#f59e0b";
                ctx.fillStyle = starColor + "cc";
                ctx.beginPath();
                ctx.arc(sx, sy, star.size, 0, Math.PI * 2);
                ctx.fill();
            });

            // Check hover
            const mx = mouseRef.current.x;
            const my = mouseRef.current.y;
            const mdx = mx - planet.x;
            const mdy = my - planet.y;
            if (Math.sqrt(mdx * mdx + mdy * mdy) < planet.radius + 10) {
                hovered = planet;
            }
        });

        const current = hovered as Planet | null;
        const prevId = hoveredRef.current ? (hoveredRef.current as Planet).topic : null;
        const nextId = current ? current.topic : null;
        if (prevId !== nextId) {
            hoveredRef.current = current;
            setHoveredPlanet(current);
        }

        animationRef.current = requestAnimationFrame(animate);
    }, []);

    // ResizeObserver for responsive canvas
    useEffect(() => {
        const container = containerRef.current;
        const canvas = canvasRef.current;
        if (!container || !canvas) return;

        const ro = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect;
            canvas.width = width;
            canvas.height = height;
        });
        ro.observe(container);
        return () => ro.disconnect();
    }, []);

    useEffect(() => {
        animationRef.current = requestAnimationFrame(animate);
        return () => {
            if (animationRef.current) cancelAnimationFrame(animationRef.current);
        };
    }, [animate]);

    // Handle mouse move
    const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const rect = canvasRef.current?.getBoundingClientRect();
        if (rect) {
            mouseRef.current = {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
            };
        }
    };

    return (
        <div className="space-y-6">
            <header className="flex items-end justify-between">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight">
                        Narrative <span className="text-gradient">Galaxy</span>
                    </h1>
                    <p className="text-text-muted mt-1">
                        Force-directed topic universe · {selectedMonth}
                    </p>
                </div>
                <div className="flex items-center gap-4 text-xs text-text-muted">
                    <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-accent-emerald" /> Positive
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-accent-amber" /> Neutral
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-accent-rose" /> Negative
                    </span>
                </div>
            </header>

            {/* Galaxy Canvas */}
            <div ref={containerRef} className="glass-card p-2 relative overflow-hidden" style={{ height: 520 }}>
                <canvas
                    ref={canvasRef}
                    className="w-full h-full rounded-xl cursor-crosshair"
                    onMouseMove={handleMouseMove}
                />

                {/* Hover tooltip */}
                {hoveredPlanet && (
                    <div
                        className="absolute pointer-events-none glass-card p-3 border border-border-subtle z-20"
                        style={{
                            left: Math.min(mouseRef.current.x + 16, 700),
                            top: Math.min(mouseRef.current.y - 20, 400),
                        }}
                    >
                        <p className="font-semibold text-sm">{hoveredPlanet.topic}</p>
                        <p className="text-xs text-text-muted">{hoveredPlanet.count} posts</p>
                        <p className={`text-sm font-mono ${hoveredPlanet.sentiment >= 0 ? "text-accent-emerald" : "text-accent-rose"}`}>
                            {hoveredPlanet.sentiment >= 0 ? "+" : ""}{hoveredPlanet.sentiment.toFixed(2)}
                        </p>
                    </div>
                )}

                {/* Floating label */}
                <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-bg-elevated/80 backdrop-blur text-xs text-text-muted">
                    <Orbit className="w-3 h-3" />
                    {summary?.topTopics?.length || 0} topics · {commentsData?.total || 0} posts orbiting
                </div>
            </div>
        </div>
    );
}
