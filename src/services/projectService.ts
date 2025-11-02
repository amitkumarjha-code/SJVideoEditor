import { ProjectData, ProjectMetadata } from '../types/project';
import { useTimelineStore } from '../stores/timelineStore';
import { useMediaStore } from '../stores/mediaStore';
import { useEditorStore } from '../stores/editorStore';
import { useProjectStore } from '../stores/projectStore';

const PROJECT_STORAGE_KEY = 'sjvideo_project';
const PROJECTS_LIST_KEY = 'sjvideo_projects_list';
const AUTO_SAVE_KEY = 'sjvideo_autosave';

export class ProjectService {
    /**
     * Get current project state from stores
     */
    static getCurrentProjectData(projectName: string): ProjectData {
        const timeline = useTimelineStore.getState().timeline;
        const mediaItems = useMediaStore.getState().mediaItems;
        const exportSettings = useEditorStore.getState().exportSettings;
        const currentProject = useProjectStore.getState().currentProject;

        const metadata: ProjectMetadata = {
            id: currentProject?.metadata.id || this.generateId(),
            name: projectName,
            createdAt: currentProject?.metadata.createdAt || Date.now(),
            updatedAt: Date.now(),
            version: '1.0.0'
        };

        return {
            metadata,
            timeline,
            media: mediaItems.map(item => ({
                ...item,
                // Don't serialize blob/url, just metadata
                blob: undefined,
                url: undefined
            })),
            settings: exportSettings
        };
    }

    /**
     * Save project to localStorage
     */
    static async saveProject(projectName: string): Promise<void> {
        try {
            const projectData = this.getCurrentProjectData(projectName);

            // Save current project
            localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(projectData));

            // Update projects list
            this.addToProjectsList(projectData.metadata);

            // Update project store
            useProjectStore.getState().setCurrentProject(projectData);
            useProjectStore.getState().setDirty(false);
            useProjectStore.getState().setLastSaved(Date.now());

            console.log('Project saved:', projectData.metadata.name);
        } catch (error) {
            console.error('Failed to save project:', error);
            throw new Error('Failed to save project to localStorage');
        }
    }

    /**
     * Auto-save project (separate from manual save)
     */
    static async autoSaveProject(projectName: string): Promise<void> {
        try {
            const projectData = this.getCurrentProjectData(projectName);
            localStorage.setItem(AUTO_SAVE_KEY, JSON.stringify(projectData));
            useProjectStore.getState().setLastSaved(Date.now());
            console.log('Auto-saved:', new Date().toLocaleTimeString());
        } catch (error) {
            console.error('Auto-save failed:', error);
        }
    }

    /**
     * Load project from localStorage
     */
    static async loadProject(projectId?: string): Promise<ProjectData | null> {
        try {
            const stored = projectId
                ? this.loadProjectById(projectId)
                : localStorage.getItem(PROJECT_STORAGE_KEY);

            if (!stored) {
                console.log('No saved project found');
                return null;
            }

            const projectData: ProjectData = JSON.parse(stored);

            // Restore stores
            useTimelineStore.getState().restoreTimeline(projectData.timeline);
            useEditorStore.setState({ exportSettings: projectData.settings });
            useProjectStore.getState().setCurrentProject(projectData);
            useProjectStore.getState().setProjectName(projectData.metadata.name);
            useProjectStore.getState().setDirty(false);

            // Note: Media items need to be re-uploaded as we don't store blobs

            console.log('Project loaded:', projectData.metadata.name);
            return projectData;
        } catch (error) {
            console.error('Failed to load project:', error);
            throw new Error('Failed to load project from localStorage');
        }
    }

    /**
     * Check for auto-saved project
     */
    static async loadAutoSave(): Promise<ProjectData | null> {
        try {
            const stored = localStorage.getItem(AUTO_SAVE_KEY);
            if (!stored) return null;

            const projectData: ProjectData = JSON.parse(stored);
            return projectData;
        } catch (error) {
            console.error('Failed to load auto-save:', error);
            return null;
        }
    }

    /**
     * Export project as JSON file
     */
    static async exportProject(projectName: string): Promise<void> {
        try {
            const projectData = this.getCurrentProjectData(projectName);
            const json = JSON.stringify(projectData, null, 2);
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);

            const a = document.createElement('a');
            a.href = url;
            a.download = `${projectName.replace(/[^a-z0-9]/gi, '_')}_${Date.now()}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            console.log('Project exported');
        } catch (error) {
            console.error('Failed to export project:', error);
            throw new Error('Failed to export project');
        }
    }

    /**
     * Import project from JSON file
     */
    static async importProject(file: File): Promise<ProjectData> {
        try {
            const text = await file.text();
            const projectData: ProjectData = JSON.parse(text);

            // Validate project structure
            if (!projectData.metadata || !projectData.timeline) {
                throw new Error('Invalid project file format');
            }

            // Update metadata
            projectData.metadata.id = this.generateId();
            projectData.metadata.createdAt = Date.now();
            projectData.metadata.updatedAt = Date.now();

            // Restore to stores
            useTimelineStore.getState().restoreTimeline(projectData.timeline);
            useEditorStore.setState({ exportSettings: projectData.settings });
            useProjectStore.getState().setCurrentProject(projectData);
            useProjectStore.getState().setProjectName(projectData.metadata.name);
            useProjectStore.getState().setDirty(false);

            console.log('Project imported:', projectData.metadata.name);
            return projectData;
        } catch (error) {
            console.error('Failed to import project:', error);
            throw new Error('Failed to import project file');
        }
    }

    /**
     * Create new project (clear all data)
     */
    static async newProject(): Promise<void> {
        useTimelineStore.getState().clearTimeline();
        useMediaStore.getState().clearAllMedia();
        useProjectStore.getState().setCurrentProject(null);
        useProjectStore.getState().setProjectName('Untitled Project');
        useProjectStore.getState().setDirty(false);
        console.log('New project created');
    }

    /**
     * Check if there are unsaved changes
     */
    static hasUnsavedChanges(): boolean {
        return useProjectStore.getState().isDirty;
    }

    /**
     * Get list of saved projects
     */
    static getProjectsList(): ProjectMetadata[] {
        try {
            const stored = localStorage.getItem(PROJECTS_LIST_KEY);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Failed to get projects list:', error);
            return [];
        }
    }

    /**
     * Add project to projects list
     */
    private static addToProjectsList(metadata: ProjectMetadata): void {
        const list = this.getProjectsList();
        const index = list.findIndex(p => p.id === metadata.id);

        if (index >= 0) {
            list[index] = metadata;
        } else {
            list.unshift(metadata);
        }

        // Keep only last 20 projects
        const trimmed = list.slice(0, 20);
        localStorage.setItem(PROJECTS_LIST_KEY, JSON.stringify(trimmed));
    }

    /**
     * Load project by ID from projects list
     */
    private static loadProjectById(projectId: string): string | null {
        // In a real implementation, you'd store each project separately
        // For now, just return the current project if ID matches
        const current = localStorage.getItem(PROJECT_STORAGE_KEY);
        if (current) {
            const data = JSON.parse(current);
            if (data.metadata.id === projectId) {
                return current;
            }
        }
        return null;
    }

    /**
     * Delete project
     */
    static deleteProject(projectId: string): void {
        const list = this.getProjectsList().filter(p => p.id !== projectId);
        localStorage.setItem(PROJECTS_LIST_KEY, JSON.stringify(list));
        console.log('Project deleted:', projectId);
    }

    /**
     * Generate unique ID
     */
    private static generateId(): string {
        return `project_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Calculate storage usage
     */
    static getStorageInfo(): { used: number; available: number; percentage: number } {
        try {
            let totalSize = 0;
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key) {
                    const item = localStorage.getItem(key) || '';
                    totalSize += key.length + item.length;
                }
            }

            // LocalStorage limit is typically 5-10MB
            const limit = 5 * 1024 * 1024; // 5MB
            const used = totalSize * 2; // UTF-16 = 2 bytes per char
            const percentage = (used / limit) * 100;

            return {
                used,
                available: limit - used,
                percentage
            };
        } catch (error) {
            return { used: 0, available: 0, percentage: 0 };
        }
    }
}
