/**
 * Template Selector Modal
 * Simple UI for selecting YouTube or Brand templates
 */

import React, { useState } from 'react';
import './TemplateSelector.css';
import {
    templateCategories,
    ProjectTemplateWithWatermark,
    applyTemplate
} from '../../services/simplifiedTemplates';

interface TemplateSelectorProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectTemplate: (config: ReturnType<typeof applyTemplate>) => void;
}

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({
    isOpen,
    onClose,
    onSelectTemplate
}) => {
    const [selectedCategory, setSelectedCategory] = useState<'youtube' | 'brand'>('youtube');

    if (!isOpen) return null;

    const handleTemplateClick = (template: ProjectTemplateWithWatermark) => {
        const config = applyTemplate(template);
        onSelectTemplate(config);
        onClose();
    };

    const currentTemplates = selectedCategory === 'youtube'
        ? templateCategories.youtube.templates
        : templateCategories.brand.templates;

    return (
        <div className="template-selector-overlay" onClick={onClose}>
            <div className="template-selector-modal" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="template-selector-header">
                    <h2>Choose a Template</h2>
                    <button className="close-button" onClick={onClose}>×</button>
                </div>

                {/* Category Tabs */}
                <div className="template-category-tabs">
                    <button
                        className={`category-tab ${selectedCategory === 'youtube' ? 'active' : ''}`}
                        onClick={() => setSelectedCategory('youtube')}
                    >
                        {templateCategories.youtube.icon} {templateCategories.youtube.name}
                    </button>
                    <button
                        className={`category-tab ${selectedCategory === 'brand' ? 'active' : ''}`}
                        onClick={() => setSelectedCategory('brand')}
                    >
                        {templateCategories.brand.icon} {templateCategories.brand.name}
                    </button>
                </div>

                {/* Category Description */}
                <div className="category-description">
                    {selectedCategory === 'youtube'
                        ? templateCategories.youtube.description
                        : templateCategories.brand.description}
                </div>

                {/* Template Cards */}
                <div className="template-cards">
                    {currentTemplates.map((template) => (
                        <div key={template.id} className="template-card">
                            {/* Preview Box */}
                            <div className="template-preview">
                                <div
                                    className="preview-aspect-ratio"
                                    style={{
                                        aspectRatio: `${template.config.resolution.width} / ${template.config.resolution.height}`
                                    }}
                                >
                                    <div className="preview-content">
                                        <div className="preview-resolution">
                                            {template.config.resolution.width}×{template.config.resolution.height}
                                        </div>
                                        <div className="preview-fps">
                                            {template.config.fps} FPS
                                        </div>
                                        {template.watermark && (
                                            <div
                                                className="preview-watermark"
                                                style={{
                                                    position: 'absolute',
                                                    ...(template.watermark.position === 'bottom-right' && {
                                                        bottom: '8px',
                                                        right: '8px'
                                                    }),
                                                    ...(template.watermark.position === 'top-right' && {
                                                        top: '8px',
                                                        right: '8px'
                                                    }),
                                                    ...(template.watermark.position === 'top-left' && {
                                                        top: '8px',
                                                        left: '8px'
                                                    }),
                                                    ...(template.watermark.position === 'bottom-left' && {
                                                        bottom: '8px',
                                                        left: '8px'
                                                    }),
                                                    fontSize: '8px',
                                                    opacity: 0.5,
                                                    background: 'linear-gradient(135deg, #06b6d4, #3b82f6, #8b5cf6)',
                                                    WebkitBackgroundClip: 'text',
                                                    WebkitTextFillColor: 'transparent',
                                                    fontWeight: 'bold'
                                                }}
                                            >
                                                TLT
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Template Info */}
                            <div className="template-info">
                                <h3 className="template-name">{template.name}</h3>
                                <p className="template-description">{template.description}</p>

                                {/* Template Features */}
                                <div className="template-features">
                                    <span className="feature-badge">
                                        🎬 {template.config.tracks.filter(t => t.type === 'video').length} Video Tracks
                                    </span>
                                    <span className="feature-badge">
                                        🎵 {template.config.tracks.filter(t => t.type === 'audio' || t.type === 'music').length} Audio Tracks
                                    </span>
                                    {template.watermark && (
                                        <span className="feature-badge watermark-badge">
                                            💧 Watermark
                                        </span>
                                    )}
                                </div>

                                {/* Use Template Button */}
                                <button
                                    className="use-template-button"
                                    onClick={() => handleTemplateClick(template)}
                                >
                                    Use This Template
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Footer Info */}
                <div className="template-selector-footer">
                    <p>💡 All templates include the theLittleTsunami watermark for brand consistency</p>
                </div>
            </div>
        </div>
    );
};

export default TemplateSelector;
