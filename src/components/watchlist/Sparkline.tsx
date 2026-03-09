'use client';

import { useRef, useEffect, memo } from 'react';

interface SparklineProps {
    data: number[];
    width?: number;
    height?: number;
    color?: string;
    className?: string;
}

function SparklineInner({ data, width = 60, height = 20, color, className }: SparklineProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || data.length < 2) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, width, height);

        const min = Math.min(...data);
        const max = Math.max(...data);
        const range = max - min || 1;
        const padding = 2;
        const plotHeight = height - padding * 2;
        const plotWidth = width - padding * 2;

        // Determine color from trend if not specified
        const isUp = data[data.length - 1] >= data[0];
        const lineColor = color || (isUp ? '#22c55e' : '#ef4444');

        ctx.beginPath();
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 1.2;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        for (let i = 0; i < data.length; i++) {
            const x = padding + (i / (data.length - 1)) * plotWidth;
            const y = padding + plotHeight - ((data[i] - min) / range) * plotHeight;
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.stroke();

        // Fill gradient beneath the line
        ctx.lineTo(padding + plotWidth, padding + plotHeight);
        ctx.lineTo(padding, padding + plotHeight);
        ctx.closePath();

        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, lineColor + '30');
        gradient.addColorStop(1, lineColor + '05');
        ctx.fillStyle = gradient;
        ctx.fill();
    }, [data, width, height, color]);

    if (data.length < 2) {
        return <div className={className} style={{ width, height }} />;
    }

    return (
        <canvas
            ref={canvasRef}
            className={className}
            style={{ width, height, display: 'block' }}
        />
    );
}

export const Sparkline = memo(SparklineInner);
