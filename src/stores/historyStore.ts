import { create } from 'zustand';
import { Timeline } from '../types/timeline';

interface HistoryEntry {
    timeline: Timeline;
    action: string;
    timestamp: number;
}

interface HistoryState {
    past: HistoryEntry[];
    present: HistoryEntry;
    future: HistoryEntry[];
}

interface HistoryStore {
    history: HistoryState;

    // Actions
    saveState: (timeline: Timeline, action: string) => void;
    undo: () => Timeline | null;
    redo: () => Timeline | null;
    canUndo: () => boolean;
    canRedo: () => boolean;
    clearHistory: () => void;
    getHistoryList: () => { past: HistoryEntry[]; future: HistoryEntry[] };
}

const MAX_HISTORY = 50; // Limit history to prevent memory issues

const initialTimeline: Timeline = {
    tracks: [
        { id: 'video-1', type: 'video', name: 'Video Track 1', clips: [], muted: false, locked: false, height: 80 },
        { id: 'audio-1', type: 'audio', name: 'Audio Track 1', clips: [], muted: false, locked: false, height: 60 },
        { id: 'music-1', type: 'audio', name: 'Background Music', clips: [], muted: false, locked: false, height: 60 },
        { id: 'text-1', type: 'text', name: 'Text Track 1', clips: [], muted: false, locked: false, height: 50 }
    ],
    duration: 0,
    currentTime: 0,
    zoom: 1,
    markers: [],
    captions: []
};

const initialHistory: HistoryState = {
    past: [],
    present: {
        timeline: initialTimeline,
        action: 'Initial state',
        timestamp: Date.now()
    },
    future: []
};

export const useHistoryStore = create<HistoryStore>((set, get) => ({
    history: initialHistory,

    saveState: (timeline: Timeline, action: string) => {
        set((state) => {
            const newPast = [...state.history.past, state.history.present].slice(-MAX_HISTORY);
            return {
                history: {
                    past: newPast,
                    present: {
                        timeline,
                        action,
                        timestamp: Date.now()
                    },
                    future: [] // Clear future when new action is performed
                }
            };
        });
    },

    undo: () => {
        const { history } = get();
        if (history.past.length === 0) return null;

        const previous = history.past[history.past.length - 1];
        const newPast = history.past.slice(0, -1);

        set({
            history: {
                past: newPast,
                present: previous,
                future: [history.present, ...history.future]
            }
        });

        return previous.timeline;
    },

    redo: () => {
        const { history } = get();
        if (history.future.length === 0) return null;

        const next = history.future[0];
        const newFuture = history.future.slice(1);

        set({
            history: {
                past: [...history.past, history.present],
                present: next,
                future: newFuture
            }
        });

        return next.timeline;
    },

    canUndo: () => {
        const { history } = get();
        return history.past.length > 0;
    },

    canRedo: () => {
        const { history } = get();
        return history.future.length > 0;
    },

    clearHistory: () => {
        set({ history: initialHistory });
    },

    getHistoryList: () => {
        const { history } = get();
        return {
            past: history.past,
            future: history.future
        };
    }
}));
