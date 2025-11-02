import React, { useRef, useState } from 'react';
import { useProjectStore } from '../../stores/projectStore';
import { useNotification } from '../../contexts/NotificationContext';
import { ProjectService } from '../../services/projectService';

interface ProjectMenuProps {
    onNewProject: () => void;
    onOpenProject: () => void;
}

export const ProjectMenu: React.FC<ProjectMenuProps> = ({ onNewProject, onOpenProject }) => {
    const { projectName, isDirty, lastSaved, isSaving } = useProjectStore();
    const { showSuccess, showError } = useNotification();
    const [isOpen, setIsOpen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSave = async () => {
        try {
            await ProjectService.saveProject(projectName);
            showSuccess('Project saved successfully!');
        } catch (error) {
            showError('Failed to save project');
        }
    };

    const handleExport = async () => {
        try {
            await ProjectService.exportProject(projectName);
            showSuccess('Project exported successfully!');
        } catch (error) {
            showError('Failed to export project');
        }
    };

    const handleImport = () => {
        fileInputRef.current?.click();
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (isDirty) {
            const confirm = window.confirm('You have unsaved changes. Continue importing?');
            if (!confirm) return;
        }

        try {
            await ProjectService.importProject(file);
            showSuccess('Project imported successfully!');
            setIsOpen(false);
        } catch (error) {
            showError('Failed to import project');
        }

        // Reset input
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleNewProject = () => {
        if (isDirty) {
            const confirm = window.confirm('You have unsaved changes. Create new project?');
            if (!confirm) return;
        }

        onNewProject();
        setIsOpen(false);
    };

    const getLastSavedText = () => {
        if (!lastSaved) return 'Never saved';

        const now = Date.now();
        const diff = now - lastSaved;
        const seconds = Math.floor(diff / 1000);
        const minutes = Math.floor(seconds / 60);

        if (seconds < 60) return `Saved ${seconds}s ago`;
        if (minutes < 60) return `Saved ${minutes}m ago`;
        return new Date(lastSaved).toLocaleTimeString();
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
                <span className="font-medium">Project</span>
                {isDirty && <span className="w-2 h-2 bg-yellow-500 rounded-full" title="Unsaved changes"></span>}
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="absolute left-0 top-full mt-2 w-72 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-50">
                        <div className="p-3 border-b border-gray-700">
                            <p className="font-medium text-white truncate">{projectName}</p>
                            <p className="text-xs text-gray-400 mt-1 flex items-center gap-2">
                                {isSaving ? (
                                    <>
                                        <span className="inline-block w-3 h-3 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></span>
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        {isDirty ? '● Unsaved changes' : '✓ All changes saved'}
                                        <span className="ml-auto">{getLastSavedText()}</span>
                                    </>
                                )}
                            </p>
                        </div>

                        <div className="p-2">
                            <button
                                onClick={handleNewProject}
                                className="w-full text-left px-3 py-2 text-white hover:bg-gray-700 rounded flex items-center gap-3"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                New Project
                                <kbd className="ml-auto text-xs bg-gray-700 px-2 py-1 rounded">Ctrl+N</kbd>
                            </button>

                            <button
                                onClick={handleSave}
                                disabled={!isDirty}
                                className="w-full text-left px-3 py-2 text-white hover:bg-gray-700 rounded flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                                </svg>
                                Save Project
                                <kbd className="ml-auto text-xs bg-gray-700 px-2 py-1 rounded">Ctrl+S</kbd>
                            </button>

                            <button
                                onClick={onOpenProject}
                                className="w-full text-left px-3 py-2 text-white hover:bg-gray-700 rounded flex items-center gap-3"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                                </svg>
                                Open Project
                                <kbd className="ml-auto text-xs bg-gray-700 px-2 py-1 rounded">Ctrl+O</kbd>
                            </button>

                            <div className="my-2 border-t border-gray-700"></div>

                            <button
                                onClick={handleExport}
                                className="w-full text-left px-3 py-2 text-white hover:bg-gray-700 rounded flex items-center gap-3"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                                </svg>
                                Export as JSON
                            </button>

                            <button
                                onClick={handleImport}
                                className="w-full text-left px-3 py-2 text-white hover:bg-gray-700 rounded flex items-center gap-3"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                </svg>
                                Import from JSON
                            </button>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".json"
                                onChange={handleFileSelect}
                                className="hidden"
                            />
                        </div>

                        <div className="p-3 border-t border-gray-700 text-xs text-gray-400">
                            Auto-save: <span className="text-green-400">Enabled</span> (every 30s)
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};
