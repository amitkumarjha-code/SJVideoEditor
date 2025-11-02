import { useEffect, useRef } from 'react';
import { useProjectStore } from '../stores/projectStore';
import { useNotification } from '../contexts/NotificationContext';
import { ProjectService } from '../services/projectService';

/**
 * Hook to auto-save project at regular intervals
 */
export const useAutoSave = () => {
    const { projectName, isDirty, autoSaveConfig, setSaving } = useProjectStore();
    const { showInfo } = useNotification();
    const intervalRef = useRef<number | null>(null);

    useEffect(() => {
        if (!autoSaveConfig.enabled) {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
            return;
        }

        // Clear existing interval
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }

        // Set up auto-save interval
        intervalRef.current = window.setInterval(async () => {
            if (isDirty) {
                try {
                    setSaving(true);
                    await ProjectService.autoSaveProject(projectName);
                    // Only show notification occasionally to avoid spam
                    if (Math.random() < 0.2) {
                        showInfo('Auto-saved');
                    }
                } catch (error) {
                    console.error('Auto-save failed:', error);
                } finally {
                    setSaving(false);
                }
            }
        }, autoSaveConfig.interval);

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [autoSaveConfig.enabled, autoSaveConfig.interval, isDirty, projectName, setSaving, showInfo]);
};
