"use client";
import { useQuery } from "@tanstack/react-query";
import { useState, useRef, useEffect, useCallback } from "react";
import { Network as NetworkIcon, Users, Link2, AlertTriangle } from "lucide-react";
import { fetchComments, type CommentData } from "@/lib/api";
import { useAstra } from "@/lib/store";

/**
 * Influence Network — Who's driving the conversation?
 * A network graph of accounts, sized by their post volume,
 * colored by sentiment. Reveals coordinated campaigns visually.
 */

interface NetworkNode {
    id: string;
    label: string;
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    sentiment: number;
    postCount: number;
    topics: string[];
    type: "person" | "org" | "topic";
}

interface NetworkEdge {
    source: string;
    target: string;
    weight: number;
}

function buildNetwork(comments: CommentData[]): { nodes: NetworkNode[]; edges: NetworkEdge[] } {
    const nodeMap = new Map<string, { sentiment: number[]; topics: Set<string>; count: number; type: "person" | "org" | "topic" }>();
    const edgeMap = new Map<string, number>();

    comments.forEach((comment) => {
        // Extract entities
        const people = comment.entities?.people || [];
        const orgs = comment.entities?.orgs || [];
        const topic = comment.topic;

        const entities = [
            ...people.map((p) => ({ id: p, type: "person" as const })),
            ...orgs.map((o) => ({ id: o, type: "org" as const })),
        ];

        // Add topic as a node
        if (topic) {
            if (!nodeMap.has(topic)) {
                nodeMap.set(topic, { sentiment: [], topics: new Set(), count: 0, type: "topic" });
            }
            const node = nodeMap.get(topic)!;
            node.sentiment.push(comment.sentiment);
            node.count++;
        }

        // Add entity nodes
        entities.forEach((entity) => {
            if (!entity.id || entity.id.length < 2) return;
            if (!nodeMap.has(entity.id)) {
                nodeMap.set(entity.id, { sentiment: [], topics: new Set(), count: 0, type: entity.type });
            }
            const node = nodeMap.get(entity.id)!;
            node.sentiment.push(comment.sentiment);
            node.count++;
            if (topic) node.topics.add(topic);

            // Create edges between entity and topic
            if (topic) {
                const edgeKey = [entity.id, topic].sort().join("__");
                edgeMap.set(edgeKey, (edgeMap.get(edgeKey) || 0) + 1);
            }
        });

        // Edges between co-occurring entities
        for (let i = 0; i < entities.length; i++) {
            for (let j = i + 1; j < entities.length; j++) {
                if (!entities[i].id || !entities[j].id) continue;
                const edgeKey = [entities[i].id, entities[j].id].sort().join("__");
                edgeMap.set(edgeKey, (edgeMap.get(edgeKey) || 0) + 1);
            }
        }
    });

    // Convert to arrays
    const nodes: NetworkNode[] = [];
    let i = 0;
    nodeMap.forEach((data, id) => {
        if (data.count < 2) return; // Filter noise
        const angle = (i / nodeMap.size) * Math.PI * 2;
        const dist = 100 + Math.random() * 150;
        const avgSentiment = data.sentiment.reduce((a, b) => a + b, 0) / data.sentiment.length;
        nodes.push({
            id,
            label: id.length > 15 ? id.slice(0, 15) + "…" : id,
            x: 450 + Math.cos(angle) * dist,
            y: 250 + Math.sin(angle) * dist,
            vx: 0,
            vy: 0,
            radius: Math.max(10, Math.min(35, data.count * 3)),
            sentiment: avgSentiment,
            postCount: data.count,
            topics: Array.from(data.topics),
            type: data.type,
        });
        i++;
    });

    const edges: NetworkEdge[] = [];
    edgeMap.forEach((weight, key) => {
        const [source, target] = key.split("__");
        if (nodes.find((n) => n.id === source) && nodes.find((n) => n.id === target)) {
            edges.push({ source, target, weight });
        }
    });

    return { nodes, edges };
}

export default function InfluenceNetwork() {
    const { selectedMonth } = useAstra();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const animRef = useRef<number>();
    const networkRef = useRef<{ nodes: NetworkNode[]; edges: NetworkEdge[] }>({ nodes: [], edges: [] });
    const [hoveredNode, setHoveredNode] = useState<NetworkNode | null>(null);
    const hoveredRef = useRef<NetworkNode | null>(null);
    const mouseRef = useRef({ x: 0, y: 0 });

    const { data, isLoading } = useQuery({
        queryKey: ["comments-network", selectedMonth],
        queryFn: () => fetchComments({ month: selectedMonth, limit: 200 }),
    });

    // Build network from comment data
    useEffect(() => {
        if (!data?.comments) return;
        networkRef.current = buildNetwork(data.comments);
    }, [data]);

    // Physics simulation
    const animate = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const w = canvas.width;
        const h = canvas.height;
        const { nodes, edges } = networkRef.current;

        // Clear
        ctx.fillStyle = "#030305";
        ctx.fillRect(0, 0, w, h);

        // Background nebula
        const nebula = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, 300);
        nebula.addColorStop(0, "rgba(99, 102, 241, 0.04)");
        nebula.addColorStop(0.5, "rgba(139, 92, 246, 0.02)");
        nebula.addColorStop(1, "transparent");
        ctx.fillStyle = nebula;
        ctx.fillRect(0, 0, w, h);

        // Force simulation
        nodes.forEach((node) => {
            // Repulsion between nodes
            nodes.forEach((other) => {
                if (node === other) return;
                const dx = node.x - other.x;
                const dy = node.y - other.y;
                const dist = Math.max(1, Math.sqrt(dx * dx + dy * dy));
                const force = 500 / (dist * dist);
                node.vx += (dx / dist) * force;
                node.vy += (dy / dist) * force;
            });

            // Center gravity
            const dx = w / 2 - node.x;
            const dy = h / 2 - node.y;
            node.vx += dx * 0.001;
            node.vy += dy * 0.001;

            // Damping
            node.vx *= 0.92;
            node.vy *= 0.92;

            node.x += node.vx;
            node.y += node.vy;

            // Bounds
            node.x = Math.max(node.radius, Math.min(w - node.radius, node.x));
            node.y = Math.max(node.radius, Math.min(h - node.radius, node.y));
        });

        // Spring forces from edges
        edges.forEach((edge) => {
            const source = nodes.find((n) => n.id === edge.source);
            const target = nodes.find((n) => n.id === edge.target);
            if (!source || !target) return;

            const dx = target.x - source.x;
            const dy = target.y - source.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const desiredDist = 120;
            const force = (dist - desiredDist) * 0.003;

            source.vx += (dx / dist) * force;
            source.vy += (dy / dist) * force;
            target.vx -= (dx / dist) * force;
            target.vy -= (dy / dist) * force;
        });

        // Draw edges
        edges.forEach((edge) => {
            const source = nodes.find((n) => n.id === edge.source);
            const target = nodes.find((n) => n.id === edge.target);
            if (!source || !target) return;

            const opacity = Math.min(0.4, edge.weight * 0.1);
            ctx.strokeStyle = `rgba(99, 102, 241, ${opacity})`;
            ctx.lineWidth = Math.min(3, edge.weight * 0.5);
            ctx.beginPath();
            ctx.moveTo(source.x, source.y);
            ctx.lineTo(target.x, target.y);
            ctx.stroke();
        });

        // Draw nodes
        let hovered: NetworkNode | null = null;

        nodes.forEach((node) => {
            const color = node.sentiment > 0.2 ? "#10b981" : node.sentiment < -0.2 ? "#ef4444" : "#f59e0b";
            const typeShape = node.type; // person = circle, org = square, topic = diamond

            // Glow
            const glow = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, node.radius * 2.5);
            glow.addColorStop(0, color + "30");
            glow.addColorStop(1, "transparent");
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(node.x, node.y, node.radius * 2.5, 0, Math.PI * 2);
            ctx.fill();

            // Body
            ctx.fillStyle = color + "cc";
            ctx.beginPath();

            if (typeShape === "org") {
                // Rounded square for orgs
                const r = node.radius * 0.8;
                ctx.roundRect(node.x - r, node.y - r, r * 2, r * 2, 4);
            } else if (typeShape === "topic") {
                // Diamond for topics
                ctx.moveTo(node.x, node.y - node.radius);
                ctx.lineTo(node.x + node.radius, node.y);
                ctx.lineTo(node.x, node.y + node.radius);
                ctx.lineTo(node.x - node.radius, node.y);
                ctx.closePath();
            } else {
                // Circle for people
                ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
            }
            ctx.fill();

            // Border
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Label
            ctx.fillStyle = "#f8fafc";
            ctx.font = "10px Inter, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(node.label, node.x, node.y + node.radius + 14);

            // Check hover
            const mdx = mouseRef.current.x - node.x;
            const mdy = mouseRef.current.y - node.y;
            if (Math.sqrt(mdx * mdx + mdy * mdy) < node.radius + 5) {
                hovered = node;
            }
        });

        const current = hovered as NetworkNode | null;
        const prevId = hoveredRef.current ? (hoveredRef.current as NetworkNode).id : null;
        const nextId = current ? current.id : null;
        if (prevId !== nextId) {
            hoveredRef.current = current;
            setHoveredNode(current);
        }
        animRef.current = requestAnimationFrame(animate);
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
        animRef.current = requestAnimationFrame(animate);
        return () => {
            if (animRef.current) cancelAnimationFrame(animRef.current);
        };
    }, [animate]);

    const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const rect = canvasRef.current?.getBoundingClientRect();
        if (rect) {
            mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
        }
    };

    const totalEntities = networkRef.current.nodes.filter((n) => n.type !== "topic").length;
    const negativeNodes = networkRef.current.nodes.filter((n) => n.sentiment < -0.2).length;

    return (
        <div className="space-y-6">
            <header className="flex items-end justify-between">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight">
                        Influence <span className="text-gradient">Network</span>
                    </h1>
                    <p className="text-text-muted mt-1">
                        Entity relationship intelligence · {selectedMonth}
                    </p>
                </div>
                {negativeNodes > 0 && (
                    <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-accent-rose/10 border border-accent-rose/20">
                        <AlertTriangle className="w-4 h-4 text-accent-rose" />
                        <span className="text-sm text-accent-rose font-medium">{negativeNodes} hostile nodes</span>
                    </div>
                )}
            </header>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="glass-card p-4 flex items-center gap-4">
                    <div className="w-9 h-9 rounded-xl bg-accent-indigo/10 flex items-center justify-center">
                        <Users className="w-4 h-4 text-accent-indigo" />
                    </div>
                    <div>
                        <p className="text-xs text-text-muted">Entities Tracked</p>
                        <p className="text-xl font-bold font-mono">{isLoading ? "..." : totalEntities}</p>
                    </div>
                </div>
                <div className="glass-card p-4 flex items-center gap-4">
                    <div className="w-9 h-9 rounded-xl bg-accent-violet/10 flex items-center justify-center">
                        <Link2 className="w-4 h-4 text-accent-violet" />
                    </div>
                    <div>
                        <p className="text-xs text-text-muted">Connections</p>
                        <p className="text-xl font-bold font-mono">{isLoading ? "..." : networkRef.current.edges.length}</p>
                    </div>
                </div>
                <div className="glass-card p-4 flex items-center gap-4">
                    <div className="w-9 h-9 rounded-xl bg-accent-rose/10 flex items-center justify-center">
                        <AlertTriangle className="w-4 h-4 text-accent-rose" />
                    </div>
                    <div>
                        <p className="text-xs text-text-muted">Hostile Nodes</p>
                        <p className="text-xl font-bold font-mono text-accent-rose">{isLoading ? "..." : negativeNodes}</p>
                    </div>
                </div>
            </div>

            {/* Network Canvas */}
            <div ref={containerRef} className="glass-card p-2 relative overflow-hidden" style={{ height: 520 }}>
                <canvas
                    ref={canvasRef}
                    className="w-full h-full rounded-xl cursor-crosshair"
                    onMouseMove={handleMouseMove}
                />

                {hoveredNode && (
                    <div
                        className="absolute pointer-events-none glass-card p-3 border border-border-subtle z-20"
                        style={{
                            left: Math.min(mouseRef.current.x + 16, 680),
                            top: Math.min(mouseRef.current.y - 20, 400),
                        }}
                    >
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] uppercase tracking-wider text-text-dim">{hoveredNode.type}</span>
                        </div>
                        <p className="font-semibold text-sm">{hoveredNode.id}</p>
                        <p className="text-xs text-text-muted">{hoveredNode.postCount} mentions</p>
                        <p className={`text-sm font-mono ${hoveredNode.sentiment >= 0 ? "text-accent-emerald" : "text-accent-rose"}`}>
                            {hoveredNode.sentiment >= 0 ? "+" : ""}{hoveredNode.sentiment.toFixed(2)}
                        </p>
                        {hoveredNode.topics.length > 0 && (
                            <p className="text-xs text-text-dim mt-1">Topics: {hoveredNode.topics.slice(0, 3).join(", ")}</p>
                        )}
                    </div>
                )}

                {/* Legend */}
                <div className="absolute bottom-4 left-4 flex items-center gap-4 px-3 py-1.5 rounded-lg bg-bg-elevated/80 backdrop-blur text-[10px] text-text-muted">
                    <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-full border border-text-muted" /> Person
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-sm border border-text-muted" /> Org
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rotate-45 border border-text-muted" /> Topic
                    </span>
                </div>
            </div>
        </div>
    );
}
