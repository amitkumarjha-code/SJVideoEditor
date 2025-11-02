import { useEffect } from 'react';
import { useTimelineStore } from '../stores/timelineStore';
import { useHistoryStore } from '../stores/historyStore';
import { useNotification } from '../contexts/NotificationContext';

export const useKeyboardShortcuts = () => {
    const {
        isPlaying,
        setPlaying,
        selectedClipId,
        removeClip,
        splitClip,
        duplicateClip,
        copyClip,
        pasteClip,
        timeline,
        setCurrentTime
    } = useTimelineStore();

    const { undo, redo, canUndo, canRedo } = useHistoryStore();
    const { showSuccess, showInfo } = useNotification();

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Ignore if typing in input field
            if (
                e.target instanceof HTMLInputElement ||
                e.target instanceof HTMLTextAreaElement
            ) {
                return;
            }

            // Handle Ctrl/Cmd shortcuts
            const isMod = e.ctrlKey || e.metaKey;

            if (isMod && e.key.toLowerCase() === 'c' && selectedClipId) {
                // Ctrl+C: Copy clip
                e.preventDefault();
                copyClip(selectedClipId);
                showInfo('Clip copied');
                return;
            }

            if (isMod && e.key.toLowerCase() === 'v') {
                // Ctrl+V: Paste clip
                e.preventDefault();
                pasteClip();
                showInfo('Clip pasted');
                return;
            }

            if (isMod && e.key.toLowerCase() === 'd' && selectedClipId) {
                // Ctrl+D: Duplicate clip
                e.preventDefault();
                duplicateClip(selectedClipId);
                showSuccess('Clip duplicated');
                return;
            }

            if (isMod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
                // Ctrl+Z: Undo
                e.preventDefault();
                if (canUndo()) {
                    const previousState = undo();
                    if (previousState) {
                        showInfo('Undo');
                        // Note: In a real implementation, you'd update the timeline store here
                        console.log('Undo triggered', previousState);
                    }
                }
                return;
            }

            if (isMod && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) {
                // Ctrl+Y or Ctrl+Shift+Z: Redo
                e.preventDefault();
                if (canRedo()) {
                    const nextState = redo();
                    if (nextState) {
                        showInfo('Redo');
                        // Note: In a real implementation, you'd update the timeline store here
                        console.log('Redo triggered', nextState);
                    }
                }
                return;
            }

            switch (e.key.toLowerCase()) {
                case ' ':
                    // Space: Play/Pause
                    e.preventDefault();
                    setPlaying(!isPlaying);
                    break;

                case 'delete':
                case 'backspace':
                    // Delete: Remove selected clip
                    if (selectedClipId) {
                        e.preventDefault();
                        removeClip(selectedClipId);
                    }
                    break;

                case 'arrowleft':
                    // Left Arrow: Go back 1 second (or 5 with shift)
                    e.preventDefault();
                    const backAmount = e.shiftKey ? 5 : 1;
                    setCurrentTime(Math.max(0, timeline.currentTime - backAmount));
                    break;

                case 'arrowright':
                    // Right Arrow: Go forward 1 second (or 5 with shift)
                    e.preventDefault();
                    const forwardAmount = e.shiftKey ? 5 : 1;
                    setCurrentTime(Math.min(timeline.duration, timeline.currentTime + forwardAmount));
                    break;

                case 'home':
                    // Home: Go to start
                    e.preventDefault();
                    setCurrentTime(0);
                    break;

                case 'end':
                    // End: Go to end
                    e.preventDefault();
                    setCurrentTime(timeline.duration);
                    break;

                case 'j':
                    // J: Rewind
                    e.preventDefault();
                    setCurrentTime(Math.max(0, timeline.currentTime - 0.1));
                    break;

                case 'k':
                    // K: Pause
                    e.preventDefault();
                    setPlaying(false);
                    break;

                case 'l':
                    // L: Forward
                    e.preventDefault();
                    setCurrentTime(Math.min(timeline.duration, timeline.currentTime + 0.1));
                    break;

                case 's':
                    // S: Split clip at playhead
                    if (selectedClipId) {
                        e.preventDefault();
                        splitClip(selectedClipId, timeline.currentTime);
                    }
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isPlaying, selectedClipId, timeline.currentTime, timeline.duration]);
};
