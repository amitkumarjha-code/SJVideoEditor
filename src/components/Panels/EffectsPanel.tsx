import React, { useState } from 'react';
import { useTimelineStore } from '../../stores/timelineStore';
import { FilterEffect } from '../../types/timeline';
import { generateId } from '../../utils/helpers';

type EffectType = 'brightness' | 'contrast' | 'saturation' | 'blur' | 'grayscale' | 'sepia' | 'hue-rotate' | 'invert';

interface EffectPreset {
    type: EffectType;
    name: string;
    description: string;
    defaultIntensity: number;
    min: number;
    max: number;
    unit: string;
}

const EFFECT_PRESETS: Record<EffectType, EffectPreset> = {
    brightness: {
        type: 'brightness',
        name: 'Brightness',
        description: 'Adjust brightness',
        defaultIntensity: 100,
        min: 0,
        max: 200,
        unit: '%'
    },
    contrast: {
        type: 'contrast',
        name: 'Contrast',
        description: 'Adjust contrast',
        defaultIntensity: 100,
        min: 0,
        max: 200,
        unit: '%'
    },
    saturation: {
        type: 'saturation',
        name: 'Saturation',
        description: 'Adjust color saturation',
        defaultIntensity: 100,
        min: 0,
        max: 200,
        unit: '%'
    },
    blur: {
        type: 'blur',
        name: 'Blur',
        description: 'Apply blur',
        defaultIntensity: 0,
        min: 0,
        max: 20,
        unit: 'px'
    },
    grayscale: {
        type: 'grayscale',
        name: 'Grayscale',
        description: 'Black and white',
        defaultIntensity: 100,
        min: 0,
        max: 100,
        unit: '%'
    },
    sepia: {
        type: 'sepia',
        name: 'Sepia',
        description: 'Vintage sepia tone',
        defaultIntensity: 100,
        min: 0,
        max: 100,
        unit: '%'
    },
    'hue-rotate': {
        type: 'hue-rotate',
        name: 'Hue Rotate',
        description: 'Rotate colors',
        defaultIntensity: 0,
        min: 0,
        max: 360,
        unit: 'deg'
    },
    invert: {
        type: 'invert',
        name: 'Invert',
        description: 'Invert colors',
        defaultIntensity: 100,
        min: 0,
        max: 100,
        unit: '%'
    }
};

export const EffectsPanel: React.FC = () => {
    const { timeline, selectedClipId, addEffect, removeEffect, updateEffect, toggleEffect } = useTimelineStore();
    const [selectedEffectType, setSelectedEffectType] = useState<EffectType | null>(null);

    const selectedClip = timeline.tracks
        .flatMap(track => track.clips)
        .find(clip => clip.id === selectedClipId);

    if (!selectedClipId || !selectedClip) {
        return (
            <div className="p-4 text-gray-400 text-sm">
                Select a clip to apply effects
            </div>
        );
    }

    const activeEffects = selectedClip.effects.filter((e): e is FilterEffect => 'id' in e);

    const handleAddEffect = (type: EffectType) => {
        const preset = EFFECT_PRESETS[type];
        const newEffect: FilterEffect = {
            id: generateId(),
            type,
            intensity: preset.defaultIntensity,
            enabled: true
        };
        addEffect(selectedClipId, newEffect);
        setSelectedEffectType(null);
    };

    const handleRemoveEffect = (effectId: string) => {
        removeEffect(selectedClipId, effectId);
    };

    const handleIntensityChange = (effectId: string, intensity: number) => {
        updateEffect(selectedClipId, effectId, { intensity });
    };

    const handleToggleEffect = (effectId: string) => {
        toggleEffect(selectedClipId, effectId);
    };

    return (
        <div className="p-4 space-y-4">
            <div>
                <h3 className="text-sm font-medium text-white mb-3">Effects</h3>

                {/* Active Effects */}
                {activeEffects.length > 0 && (
                    <div className="space-y-3 mb-4">
                        {activeEffects.map(effect => {
                            const preset = EFFECT_PRESETS[effect.type];
                            return (
                                <div
                                    key={effect.id}
                                    className={`bg-gray-800 rounded p-3 border ${effect.enabled ? 'border-gray-700' : 'border-gray-800'
                                        }`}
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => handleToggleEffect(effect.id)}
                                                className={`w-5 h-5 rounded flex items-center justify-center ${effect.enabled
                                                        ? 'bg-primary-600 text-white'
                                                        : 'bg-gray-700 text-gray-500'
                                                    }`}
                                            >
                                                {effect.enabled && '✓'}
                                            </button>
                                            <span className="text-sm font-medium text-white">
                                                {preset.name}
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => handleRemoveEffect(effect.id)}
                                            className="text-red-400 hover:text-red-300 text-sm"
                                        >
                                            ✕
                                        </button>
                                    </div>

                                    <div className="space-y-1">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-gray-400">Intensity</span>
                                            <span className="text-white">
                                                {effect.intensity}{preset.unit}
                                            </span>
                                        </div>
                                        <input
                                            type="range"
                                            min={preset.min}
                                            max={preset.max}
                                            value={effect.intensity}
                                            onChange={(e) =>
                                                handleIntensityChange(effect.id, Number(e.target.value))
                                            }
                                            disabled={!effect.enabled}
                                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Add Effect Button */}
                <div className="relative">
                    <button
                        onClick={() => setSelectedEffectType(selectedEffectType ? null : 'brightness')}
                        className="w-full px-3 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded text-sm transition-colors"
                    >
                        + Add Effect
                    </button>

                    {selectedEffectType !== null && (
                        <div className="absolute left-0 right-0 top-full mt-2 bg-gray-900 border border-gray-700 rounded shadow-lg z-10 max-h-64 overflow-y-auto">
                            {Object.values(EFFECT_PRESETS).map(preset => (
                                <button
                                    key={preset.type}
                                    onClick={() => handleAddEffect(preset.type)}
                                    className="w-full text-left px-3 py-2 hover:bg-gray-800 transition-colors"
                                >
                                    <div className="text-sm font-medium text-white">
                                        {preset.name}
                                    </div>
                                    <div className="text-xs text-gray-400">
                                        {preset.description}
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {activeEffects.length === 0 && (
                <div className="text-xs text-gray-500 text-center py-4">
                    No effects applied
                </div>
            )}
        </div>
    );
};
