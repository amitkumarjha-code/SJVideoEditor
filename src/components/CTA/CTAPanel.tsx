/**
 * CTA Panel Component
 * UI for browsing and adding call-to-action animation overlays
 */

import React, { useState } from 'react';
import './CTAPanel.css';
import { ctaPresets, getCTAPresetsByCategory, getCTACategories } from '../../services/ctaPresets';
import { CTAPreset, CTACategory } from '../../types/cta';

interface CTAPanelProps {
    isOpen: boolean;
    onClose: () => void;
    onAddCTA: (preset: CTAPreset, duration?: number) => void;
}

export const CTAPanel: React.FC<CTAPanelProps> = ({ isOpen, onClose, onAddCTA }) => {
    const [selectedCategory, setSelectedCategory] = useState<CTACategory | 'all'>('all');
    const [customDuration, setCustomDuration] = useState<number>(5);

    if (!isOpen) return null;

    const categories = getCTACategories();
    const filteredPresets = selectedCategory === 'all'
        ? ctaPresets
        : getCTAPresetsByCategory(selectedCategory);

    const handleAddCTA = (preset: CTAPreset) => {
        onAddCTA(preset, customDuration);
        onClose();
    };

    const getCategoryIcon = (category: string) => {
        const icons: Record<string, string> = {
            'all': '🎯',
            'subscribe': '🔔',
            'like-comment': '👍',
            'follow': '✨',
            'click': '👆',
            'notification': '🔔',
            'info': 'ℹ️',
            'social': '📱',
            'custom': '⚡'
        };
        return icons[category] || '🎯';
    };

    return (
        <div className="cta-panel-overlay" onClick={onClose}>
            <div className="cta-panel" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="cta-panel-header">
                    <div>
                        <h2>Call-to-Action Overlays</h2>
                        <p>Add animated CTAs to boost engagement</p>
                    </div>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                {/* Category Filter */}
                <div className="cta-categories">
                    <button
                        className={`category-btn ${selectedCategory === 'all' ? 'active' : ''}`}
                        onClick={() => setSelectedCategory('all')}
                    >
                        {getCategoryIcon('all')} All ({ctaPresets.length})
                    </button>
                    {categories.map(({ category, count, label }) => (
                        <button
                            key={category}
                            className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                            onClick={() => setSelectedCategory(category)}
                        >
                            {getCategoryIcon(category)} {label} ({count})
                        </button>
                    ))}
                </div>

                {/* Presets Grid */}
                <div className="cta-presets-grid">
                    {filteredPresets.map((preset) => (
                        <div
                            key={preset.id}
                            className="cta-preset-card"
                        >
                            {/* Preview Area */}
                            <div className="preset-preview">
                                {preset.elements.map((element, idx) => (
                                    <div
                                        key={idx}
                                        className={`preview-element animation-${element.animation.type}`}
                                        style={{
                                            backgroundColor: element.style.backgroundColor,
                                            color: element.style.textColor,
                                            borderRadius: `${element.style.borderRadius || 0}px`,
                                            fontSize: `${element.style.fontSize * 0.4}px`,
                                            fontWeight: element.style.fontWeight,
                                            padding: `${element.style.padding.top * 0.4}px ${element.style.padding.right * 0.4}px`,
                                            opacity: element.style.opacity
                                        }}
                                    >
                                        {element.content}
                                    </div>
                                ))}
                            </div>

                            {/* Info */}
                            <div className="preset-info">
                                <h3>{preset.name}</h3>
                                <p>{preset.description}</p>
                                <div className="preset-tags">
                                    {preset.tags.slice(0, 3).map((tag) => (
                                        <span key={tag} className="tag">{tag}</span>
                                    ))}
                                </div>
                            </div>

                            {/* Action Button */}
                            <button
                                className="add-cta-btn"
                                onClick={() => handleAddCTA(preset)}
                            >
                                Add to Timeline
                            </button>
                        </div>
                    ))}
                </div>

                {/* Footer with Duration Control */}
                <div className="cta-panel-footer">
                    <div className="duration-control">
                        <label>Default Duration:</label>
                        <input
                            type="number"
                            min="1"
                            max="30"
                            value={customDuration}
                            onChange={(e) => setCustomDuration(Number(e.target.value))}
                        />
                        <span>seconds</span>
                    </div>
                    <div className="footer-info">
                        💡 Tip: CTAs will be added to the current playhead position
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CTAPanel;
