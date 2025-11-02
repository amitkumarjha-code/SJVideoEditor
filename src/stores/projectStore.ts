import { create } from 'zustand';
import { ProjectData, AutoSaveConfig } from '../types/project';

interface ProjectState {
    currentProject: ProjectData | null;
    projectName: string;
    isDirty: boolean; // Has unsaved changes
    isSaving: boolean;
    lastSaved: number | null;
    autoSaveConfig: AutoSaveConfig;

    // Actions
    setProjectName: (name: string) => void;
    setDirty: (dirty: boolean) => void;
    setCurrentProject: (project: ProjectData | null) => void;
    setAutoSaveConfig: (config: Partial<AutoSaveConfig>) => void;
    setSaving: (saving: boolean) => void;
    setLastSaved: (timestamp: number) => void;
}

export const useProjectStore = create<ProjectState>((set) => ({
    currentProject: null,
    projectName: 'Untitled Project',
    isDirty: false,
    isSaving: false,
    lastSaved: null,
    autoSaveConfig: {
        enabled: true,
        interval: 30000, // 30 seconds
        maxVersions: 10
    },

    setProjectName: (name) => set({ projectName: name, isDirty: true }),
    setDirty: (dirty) => set({ isDirty: dirty }),
    setCurrentProject: (project) => set({ currentProject: project }),
    setAutoSaveConfig: (config) => set((state) => ({
        autoSaveConfig: { ...state.autoSaveConfig, ...config }
    })),
    setSaving: (saving) => set({ isSaving: saving }),
    setLastSaved: (timestamp) => set({ lastSaved: timestamp })
}));
