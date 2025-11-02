import { create } from 'zustand';
import { ExportSettings, ExportProgress } from '../types/export';

interface EditorStore {
    ffmpegLoaded: boolean;
    exportProgress: ExportProgress;
    exportSettings: ExportSettings;

    // Actions
    setFFmpegLoaded: (loaded: boolean) => void;
    setExportProgress: (progress: ExportProgress) => void;
    setExportSettings: (settings: ExportSettings) => void;
    resetExport: () => void;
}

const defaultExportSettings: ExportSettings = {
    resolution: '1080p',
    fps: 30,
    format: 'mp4',
    quality: 'high',
    codec: 'h264'
};

const defaultExportProgress: ExportProgress = {
    progress: 0,
    currentTime: 0,
    status: 'idle'
};

export const useEditorStore = create<EditorStore>((set) => ({
    ffmpegLoaded: false,
    exportProgress: defaultExportProgress,
    exportSettings: defaultExportSettings,

    setFFmpegLoaded: (loaded) =>
        set({ ffmpegLoaded: loaded }),

    setExportProgress: (progress) =>
        set({ exportProgress: progress }),

    setExportSettings: (settings) =>
        set({ exportSettings: settings }),

    resetExport: () =>
        set({ exportProgress: defaultExportProgress })
}));
