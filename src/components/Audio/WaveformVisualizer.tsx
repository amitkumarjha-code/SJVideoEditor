import React, { useEffect, useRef, useState } from 'react';
import { WaveformData } from '../../services/audioWaveformService';

interface WaveformVisualizerProps {
    waveformData?: WaveformData;
    width: number;
    height: number;
    color?: string;
    backgroundColor?: string;
    currentTime?: number;
    duration?: number;
}

export const WaveformVisualizer: React.FC<WaveformVisualizerProps> = ({
    waveformData,
    width,
    height,
    color = '#10b981',
    backgroundColor = '#1f2937',
    currentTime = 0,
    duration = 1
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        setIsDrawing(true);

        // Clear canvas
        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, width, height);

        if (!waveformData || waveformData.peaks.length === 0) {
            // Draw placeholder when no waveform data
            ctx.strokeStyle = color + '40';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, height / 2);
            ctx.lineTo(width, height / 2);
            ctx.stroke();
            setIsDrawing(false);
            return;
        }

        // Draw waveform
        const peaks = waveformData.peaks;
        const barWidth = width / peaks.length;
        const halfHeight = height / 2;

        ctx.fillStyle = color;

        for (let i = 0; i < peaks.length; i++) {
            const x = i * barWidth;
            const barHeight = peaks[i] * halfHeight;

            // Draw bar from center
            ctx.fillRect(
                x,
                halfHeight - barHeight / 2,
                Math.max(1, barWidth - 1),
                barHeight
            );
        }

        // Draw playhead position
        if (currentTime > 0 && duration > 0) {
            const playheadX = (currentTime / duration) * width;
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(playheadX, 0);
            ctx.lineTo(playheadX, height);
            ctx.stroke();
        }

        setIsDrawing(false);
    }, [waveformData, width, height, color, backgroundColor, currentTime, duration]);

    return (
        <canvas
            ref={canvasRef}
            width={width}
            height={height}
            className="rounded"
            style={{
                opacity: isDrawing ? 0.5 : 1,
                transition: 'opacity 0.2s'
            }}
        />
    );
};
