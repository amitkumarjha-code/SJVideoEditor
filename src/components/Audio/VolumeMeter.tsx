import React, { useEffect, useRef, useState } from 'react';

interface VolumeMeterProps {
    audioElement?: HTMLAudioElement | null;
    height?: number;
    width?: number;
}

export const VolumeMeter: React.FC<VolumeMeterProps> = ({
    audioElement,
    height = 100,
    width = 30
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const analyzerRef = useRef<AnalyserNode | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const animationRef = useRef<number>();
    const [volume, setVolume] = useState(0);

    useEffect(() => {
        if (!audioElement) return;

        // Create audio context and analyzer
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const analyzer = audioContext.createAnalyser();
        analyzer.fftSize = 256;

        // Connect audio element to analyzer
        try {
            const source = audioContext.createMediaElementSource(audioElement);
            source.connect(analyzer);
            analyzer.connect(audioContext.destination);
        } catch (error) {
            console.error('Failed to connect audio analyzer:', error);
        }

        audioContextRef.current = audioContext;
        analyzerRef.current = analyzer;

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
            if (audioContextRef.current) {
                audioContextRef.current.close();
            }
        };
    }, [audioElement]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const analyzer = analyzerRef.current;
        if (!canvas || !analyzer) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const dataArray = new Uint8Array(analyzer.frequencyBinCount);

        const draw = () => {
            analyzer.getByteFrequencyData(dataArray);

            // Calculate average volume
            const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
            const normalizedVolume = average / 255;
            setVolume(normalizedVolume);

            // Clear canvas
            ctx.fillStyle = '#1f2937';
            ctx.fillRect(0, 0, width, height);

            // Draw volume meter
            const barHeight = normalizedVolume * height;

            // Gradient from green to yellow to red
            const gradient = ctx.createLinearGradient(0, height, 0, 0);
            gradient.addColorStop(0, '#10b981'); // green
            gradient.addColorStop(0.5, '#f59e0b'); // yellow
            gradient.addColorStop(1, '#ef4444'); // red

            ctx.fillStyle = gradient;
            ctx.fillRect(0, height - barHeight, width, barHeight);

            // Draw level markers
            ctx.strokeStyle = '#374151';
            ctx.lineWidth = 1;
            for (let i = 0; i <= 4; i++) {
                const y = (height / 4) * i;
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(width, y);
                ctx.stroke();
            }

            animationRef.current = requestAnimationFrame(draw);
        };

        draw();

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [height, width]);

    return (
        <div className="flex flex-col items-center gap-2">
            <canvas
                ref={canvasRef}
                width={width}
                height={height}
                className="border border-gray-700 rounded"
            />
            <span className="text-xs text-gray-400">
                {Math.round(volume * 100)}%
            </span>
        </div>
    );
};
