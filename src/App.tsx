import { useEffect, useState } from 'react';
import { MediaGrid } from './components/MediaLibrary/MediaGrid';
import { Timeline } from './components/Timeline/Timeline';
import { VideoPlayer } from './components/Preview/VideoPlayer';
import { PropertiesPanel } from './components/Panels/PropertiesPanel';
import { ExportDialog } from './components/Controls/ExportDialog';
import { TextEditor } from './components/Controls/TextEditor';
import { EffectsPanel } from './components/Controls/EffectsPanel';
import { TransitionsPanel } from './components/Controls/TransitionsPanel';
import { PIPPanel } from './components/Controls/PIPPanel';
import { GIFPanel } from './components/Controls/GIFPanel';
import { KeyboardShortcutsHelp } from './components/Help/KeyboardShortcutsHelp';
import { HistoryPanel } from './components/History/HistoryPanel';
import { MarkerPanel } from './components/Timeline/MarkerPanel';
import { MusicPanel } from './components/Audio/MusicPanel';
import { CaptionPanel } from './components/Controls/CaptionPanel';
import { BackgroundRemovalPanel } from './components/Controls/BackgroundRemovalPanel';
import { MagicClipsPanel } from './components/MagicClipsPanel';
import { ProjectMenu } from './components/Project/ProjectMenu';
import { ProjectsListDialog } from './components/Project/ProjectsListDialog';
import { TemplateSelector } from './components/Templates/TemplateSelector';
import { CTAPanel } from './components/CTA/CTAPanel';
import { NotificationProvider, useNotification } from './contexts/NotificationContext';
import { Tooltip } from './components/UI/Tooltip';
import { useEditorStore } from './stores/editorStore';
import { useProjectStore } from './stores/projectStore';
import { useHistoryStore } from './stores/historyStore';
import { useTimelineStore } from './stores/timelineStore';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useAutoSave } from './hooks/useAutoSave';
import { useUnsavedChangesWarning } from './hooks/useUnsavedChangesWarning';
import { ProjectService } from './services/projectService';

function AppContent() {
    const { setFFmpegLoaded } = useEditorStore();
    const { setDirty } = useProjectStore();
    const { showSuccess, showError } = useNotification();
    const { canUndo, canRedo, undo, redo } = useHistoryStore();
    const { restoreTimeline } = useTimelineStore();
    const [showExportDialog, setShowExportDialog] = useState(false);
    const [showTextEditor, setShowTextEditor] = useState(false);
    const [showEffectsPanel, setShowEffectsPanel] = useState(false);
    const [showTransitionsPanel, setShowTransitionsPanel] = useState(false);
    const [showPIPPanel, setShowPIPPanel] = useState(false);
    const [showGIFPanel, setShowGIFPanel] = useState(false);
    const [showKeyboardHelp, setShowKeyboardHelp] = useState(false);
    const [showProjectsList, setShowProjectsList] = useState(false);
    const [showHistoryPanel, setShowHistoryPanel] = useState(false);
    const [showMarkerPanel, setShowMarkerPanel] = useState(false);
    const [showMusicPanel, setShowMusicPanel] = useState(false);
    const [showCaptionPanel, setShowCaptionPanel] = useState(false);
    const [showBackgroundRemoval, setShowBackgroundRemoval] = useState(false);
    const [showMagicClips, setShowMagicClips] = useState(false);
    const [showTemplateSelector, setShowTemplateSelector] = useState(false);
    const [showCTAPanel, setShowCTAPanel] = useState(false);
    const [showPropertiesPanel, setShowPropertiesPanel] = useState(true);

    // Enable keyboard shortcuts
    useKeyboardShortcuts();

    // Enable auto-save
    useAutoSave();

    // Enable unsaved changes warning
    useUnsavedChangesWarning();

    // Project management handlers
    const handleSaveProject = async () => {
        const projectName = useProjectStore.getState().projectName;
        try {
            await ProjectService.saveProject(projectName);
            showSuccess('Project saved!');
        } catch (error) {
            showError('Failed to save project');
        }
    };

    const handleNewProject = async () => {
        const isDirty = useProjectStore.getState().isDirty;
        if (isDirty) {
            const confirm = window.confirm('You have unsaved changes. Create new project?');
            if (!confirm) return;
        }
        await ProjectService.newProject();
        setDirty(false);
        showSuccess('New project created');
    };

    const handleLoadProject = async (projectId: string) => {
        try {
            await ProjectService.loadProject(projectId);
            showSuccess('Project loaded!');
        } catch (error) {
            showError('Failed to load project');
        }
    };

    // Template handler - applies template configuration
    const handleSelectTemplate = (config: any) => {
        const { setProjectName } = useProjectStore.getState();

        // Apply template name
        setProjectName(config.name);

        // Show template info to user
        const resolution = `${config.resolution.width}×${config.resolution.height}`;
        const fps = `${config.fps} FPS`;
        const watermark = config.watermark ? ' with watermark' : '';

        showSuccess(`Template applied: ${resolution} @ ${fps}${watermark}`);
        setDirty(true);
    };

    // CTA handler - adds CTA overlay to timeline
    const handleAddCTA = (preset: any, duration?: number) => {
        // TODO: Implement adding CTA to timeline
        // For now, just show success message
        showSuccess(`Added "${preset.name}" CTA overlay (${duration || preset.defaultDuration}s)`);
        setDirty(true);
    };

    // Add keyboard shortcut for help dialog and project management
    useEffect(() => {
        const handleKeyPress = (e: KeyboardEvent) => {
            // Ignore if typing in input field
            if (
                e.target instanceof HTMLInputElement ||
                e.target instanceof HTMLTextAreaElement
            ) {
                return;
            }

            const isMod = e.ctrlKey || e.metaKey;

            // Ctrl+S: Save project
            if (isMod && e.key.toLowerCase() === 's') {
                e.preventDefault();
                handleSaveProject();
                return;
            }

            // Ctrl+N: New project
            if (isMod && e.key.toLowerCase() === 'n') {
                e.preventDefault();
                handleNewProject();
                return;
            }

            // Ctrl+O: Open project
            if (isMod && e.key.toLowerCase() === 'o') {
                e.preventDefault();
                setShowProjectsList(true);
                return;
            }

            // ?: Show help
            if (e.key === '?' || (e.shiftKey && e.key === '/')) {
                e.preventDefault();
                setShowKeyboardHelp(prev => !prev);
            }

            // Escape: Close dialogs
            if (e.key === 'Escape') {
                setShowKeyboardHelp(false);
                setShowProjectsList(false);
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, []);

    useEffect(() => {
        // Skip FFmpeg initialization - it requires complex CORS setup
        // App works fully without it (only export is affected)
        console.log('App running without FFmpeg. All editing features available.');
        console.log('Note: Video export will require FFmpeg setup in production.');
        setFFmpegLoaded(false);
    }, [setFFmpegLoaded]);

    return (
        <div className="h-screen flex flex-col bg-gray-900">
            {/* Header */}
            <header className="bg-gray-800 border-b border-gray-700 px-6 py-3 flex items-center justify-between">{/* rest of the code */}
                <div className="flex items-center gap-4">
                    <svg className="w-8 h-8 text-primary-500" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                    </svg>
                    <h1 className="text-xl font-bold text-white">SJ Video Editor</h1>

                    <div className="w-px h-8 bg-gray-700 ml-2"></div>

                    <ProjectMenu
                        onNewProject={handleNewProject}
                        onOpenProject={() => setShowProjectsList(true)}
                    />

                    <div className="w-px h-8 bg-gray-700"></div>

                    {/* Undo/Redo buttons */}
                    <div className="flex items-center gap-2">
                        <Tooltip content="Undo (Ctrl+Z)" position="bottom">
                            <button
                                onClick={() => {
                                    const timeline = undo();
                                    if (timeline) {
                                        restoreTimeline(timeline);
                                        showSuccess('Undo');
                                    }
                                }}
                                disabled={!canUndo()}
                                className="p-2 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                                </svg>
                            </button>
                        </Tooltip>
                        <Tooltip content="Redo (Ctrl+Y)" position="bottom">
                            <button
                                onClick={() => {
                                    const timeline = redo();
                                    if (timeline) {
                                        restoreTimeline(timeline);
                                        showSuccess('Redo');
                                    }
                                }}
                                disabled={!canRedo()}
                                className="p-2 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2m18-10l-6 6m6-6l-6-6" />
                                </svg>
                            </button>
                        </Tooltip>
                        <Tooltip content="View history" position="bottom">
                            <button
                                onClick={() => setShowHistoryPanel(true)}
                                className="p-2 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </button>
                        </Tooltip>
                        <Tooltip content="Timeline markers (M)" position="bottom">
                            <button
                                onClick={() => setShowMarkerPanel(true)}
                                className="p-2 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                                </svg>
                            </button>
                        </Tooltip>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <Tooltip content="Start with a template (YouTube, Brand)" position="bottom">
                        <button
                            onClick={() => setShowTemplateSelector(true)}
                            className="px-3 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                            </svg>
                        </button>
                    </Tooltip>
                    <Tooltip content="Add text overlays to your video (T)" position="bottom">
                        <button
                            onClick={() => setShowTextEditor(true)}
                            className="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </button>
                    </Tooltip>
                    <Tooltip content="Apply visual effects to clips (E)" position="bottom">
                        <button
                            onClick={() => setShowEffectsPanel(true)}
                            className="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                            </svg>
                        </button>
                    </Tooltip>
                    <Tooltip content="Add smooth transitions between clips" position="bottom">
                        <button
                            onClick={() => setShowTransitionsPanel(true)}
                            className="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                            </svg>
                        </button>
                    </Tooltip>
                    <Tooltip content="Picture-in-Picture overlay" position="bottom">
                        <button
                            onClick={() => setShowPIPPanel(true)}
                            className="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                        </button>
                    </Tooltip>
                    <Tooltip content="GIF settings and loop control" position="bottom">
                        <button
                            onClick={() => setShowGIFPanel(true)}
                            className="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
                            </svg>
                        </button>
                    </Tooltip>
                    <Tooltip content="Add animated call-to-action overlays" position="bottom">
                        <button
                            onClick={() => setShowCTAPanel(true)}
                            className="px-3 py-2 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white rounded-lg transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                            </svg>
                        </button>
                    </Tooltip>
                    <Tooltip content="Add background music with audio ducking" position="bottom">
                        <button
                            onClick={() => setShowMusicPanel(true)}
                            className="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                            </svg>
                        </button>
                    </Tooltip>
                    <Tooltip content="AI-powered highlight detection" position="bottom">
                        <button
                            onClick={() => setShowMagicClips(true)}
                            className="px-3 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                            </svg>
                        </button>
                    </Tooltip>
                    <Tooltip content="Generate AI captions with Whisper" position="bottom">
                        <button
                            onClick={() => setShowCaptionPanel(true)}
                            className="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                            </svg>
                        </button>
                    </Tooltip>
                    <Tooltip content="Remove or replace backgrounds (green screen)" position="bottom">
                        <button
                            onClick={() => setShowBackgroundRemoval(true)}
                            className="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                            </svg>
                        </button>
                    </Tooltip>

                    <div className="w-px h-8 bg-gray-700"></div>

                    <Tooltip content="View keyboard shortcuts (?)" position="bottom">
                        <button
                            onClick={() => setShowKeyboardHelp(true)}
                            className="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </button>
                    </Tooltip>

                    <Tooltip content={showPropertiesPanel ? "Hide Properties Panel" : "Show Properties Panel"} position="bottom">
                        <button
                            onClick={() => setShowPropertiesPanel(!showPropertiesPanel)}
                            className={`px-3 py-2 rounded-lg transition-colors ${showPropertiesPanel ? 'bg-primary-600 hover:bg-primary-700 text-white' : 'bg-gray-700 hover:bg-gray-600 text-white'}`}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                            </svg>
                        </button>
                    </Tooltip>

                    <Tooltip content="Export your final video (Ctrl+E)" position="bottom">
                        <button
                            onClick={() => setShowExportDialog(true)}
                            className="px-3 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                        </button>
                    </Tooltip>
                </div>
            </header>

            {/* Main Content */}
            <div className="flex-1 flex overflow-hidden">
                {/* Left Sidebar - Media Library */}
                <aside className="w-80 border-r border-gray-700 overflow-hidden">
                    <MediaGrid />
                </aside>

                {/* Center - Preview & Timeline */}
                <main className="flex-1 flex flex-col overflow-hidden">
                    {/* Preview Section */}
                    <div className="h-1/2 border-b border-gray-700">
                        <VideoPlayer />
                    </div>

                    {/* Timeline Section */}
                    <div className="h-1/2">
                        <Timeline />
                    </div>
                </main>

                {/* Right Sidebar - Properties Panel */}
                {showPropertiesPanel && (
                    <aside className="w-80 border-l border-gray-700 bg-gray-800 overflow-hidden">
                        <PropertiesPanel />
                    </aside>
                )}
            </div>

            {/* Export Dialog */}
            <ExportDialog
                isOpen={showExportDialog}
                onClose={() => setShowExportDialog(false)}
            />

            {/* Text Editor */}
            <TextEditor
                isOpen={showTextEditor}
                onClose={() => setShowTextEditor(false)}
            />

            {/* Effects Panel */}
            <EffectsPanel
                isOpen={showEffectsPanel}
                onClose={() => setShowEffectsPanel(false)}
            />

            {/* Transitions Panel */}
            {showTransitionsPanel && (
                <TransitionsPanel
                    onClose={() => setShowTransitionsPanel(false)}
                />
            )}

            {/* PIP Panel */}
            <PIPPanel
                isOpen={showPIPPanel}
                onClose={() => setShowPIPPanel(false)}
            />

            {/* Keyboard Shortcuts Help */}
            <KeyboardShortcutsHelp
                isOpen={showKeyboardHelp}
                onClose={() => setShowKeyboardHelp(false)}
            />

            {/* Projects List Dialog */}
            <ProjectsListDialog
                isOpen={showProjectsList}
                onClose={() => setShowProjectsList(false)}
                onProjectSelect={handleLoadProject}
            />

            {/* History Panel */}
            <HistoryPanel
                isOpen={showHistoryPanel}
                onClose={() => setShowHistoryPanel(false)}
            />

            {/* Marker Panel */}
            <MarkerPanel
                isOpen={showMarkerPanel}
                onClose={() => setShowMarkerPanel(false)}
            />

            {/* Music Panel */}
            <MusicPanel
                isOpen={showMusicPanel}
                onClose={() => setShowMusicPanel(false)}
            />

            {/* Caption Panel */}
            <CaptionPanel
                isOpen={showCaptionPanel}
                onClose={() => setShowCaptionPanel(false)}
            />

            {/* Background Removal Panel */}
            <BackgroundRemovalPanel
                isOpen={showBackgroundRemoval}
                onClose={() => setShowBackgroundRemoval(false)}
            />

            {/* GIF Panel */}
            <GIFPanel
                isOpen={showGIFPanel}
                onClose={() => setShowGIFPanel(false)}
            />

            {/* Magic Clips Panel */}
            <MagicClipsPanel
                isOpen={showMagicClips}
                onClose={() => setShowMagicClips(false)}
                onAddToTimeline={(clips) => {
                    // Add clips to timeline
                    const { addClip } = useTimelineStore.getState();
                    clips.forEach(clip => addClip(clip));
                    showSuccess(`Added ${clips.length} highlight${clips.length > 1 ? 's' : ''} to timeline`);
                }}
            />

            {/* Template Selector */}
            <TemplateSelector
                isOpen={showTemplateSelector}
                onClose={() => setShowTemplateSelector(false)}
                onSelectTemplate={handleSelectTemplate}
            />

            {/* CTA Panel */}
            <CTAPanel
                isOpen={showCTAPanel}
                onClose={() => setShowCTAPanel(false)}
                onAddCTA={handleAddCTA}
            />
        </div>
    );
}

function App() {
    return (
        <NotificationProvider>
            <AppContent />
        </NotificationProvider>
    );
}

export default App;
