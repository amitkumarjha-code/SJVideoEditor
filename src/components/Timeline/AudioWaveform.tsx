import { useEffect, useRef, useState } from 'react';
import { WaveformData } from '../../types/media';
import { AudioWaveformService } from '../../services/audioWaveformService';

interface AudioWaveformProps {
    audioBlob: Blob;
    width: number;
    height: number;
    color?: string;
    preGeneratedWaveform?: WaveformData; // Use pre-generated waveform if available
}

export const AudioWaveform: React.FC<AudioWaveformProps> = ({
    audioBlob,
    width,
    height,
    color = '#10b981',
    preGeneratedWaveform
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [waveformData, setWaveformData] = useState<number[]>([]);

    useEffect(() => {
        // If we have pre-generated waveform data, use it
        if (preGeneratedWaveform?.peaks) {
            setWaveformData(preGeneratedWaveform.peaks);
            return;
        }

        // Otherwise, generate waveform on the fly
        const generateWaveform = async () => {
            try {
                const data = await AudioWaveformService.generateWaveform(audioBlob, width);
                setWaveformData(data.peaks);
            } catch (error) {
                console.error('Error generating waveform:', error);
            }
        };

        generateWaveform();
    }, [audioBlob, width, preGeneratedWaveform]);

    useEffect(() => {
        if (!canvasRef.current || waveformData.length === 0) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Clear canvas
        ctx.clearRect(0, 0, width, height);

        // Draw waveform
        ctx.fillStyle = color;
        const barWidth = width / waveformData.length;
        const centerY = height / 2;

        waveformData.forEach((value, index) => {
            const barHeight = value * (height / 2) * 0.9;
            const x = index * barWidth;
            const y = centerY - barHeight / 2;

            ctx.fillRect(x, y, Math.max(1, barWidth - 0.5), barHeight);
        });
    }, [waveformData, width, height, color]);

    return (
        <canvas
            ref={canvasRef}
            width={width}
            height={height}
            className="absolute inset-0 pointer-events-none opacity-40"
        />
    );
};
