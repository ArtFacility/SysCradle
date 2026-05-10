import React from 'react';
import { main } from '../../../wailsjs/go/models';

interface EffectsPanelProps {
    effects: main.EffectsConfig;
    onChange: (effects: Partial<main.EffectsConfig>) => void;
}

const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void }> = ({ checked, onChange }) => (
    <label className="settings-toggle">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="toggle-track" />
    </label>
);

const SliderRow: React.FC<{
    value: number; min: number; max: number; step: number;
    label: string; onChange: (v: number) => void; disabled?: boolean;
}> = ({ value, min, max, step, label, onChange, disabled }) => (
    <div className="settings-slider-row" style={{ opacity: disabled ? 0.4 : 1 }}>
        <input type="range" className="settings-slider" min={min} max={max} step={step}
            value={value} onChange={(e) => onChange(parseFloat(e.target.value))} disabled={disabled} />
        <span className="settings-slider-value">{label}</span>
    </div>
);

export const EffectsPanel: React.FC<EffectsPanelProps> = ({ effects, onChange }) => (
    <div>
        <div className="settings-section">
            <div className="settings-section-title">Scanlines</div>
            <div className="settings-row">
                <label>Enable</label>
                <Toggle checked={effects.scanlines} onChange={(v) => onChange({ scanlines: v })} />
            </div>
            <div className="settings-row">
                <label>Intensity</label>
                <SliderRow value={effects.scanlinesAlpha} min={0.01} max={0.4} step={0.01}
                    label={`${Math.round(effects.scanlinesAlpha * 100)}%`}
                    onChange={(v) => onChange({ scanlinesAlpha: v })} disabled={!effects.scanlines} />
            </div>
        </div>
        <div className="settings-section">
            <div className="settings-section-title">Flicker</div>
            <div className="settings-row">
                <label>Enable</label>
                <Toggle checked={effects.flicker} onChange={(v) => onChange({ flicker: v })} />
            </div>
            <div className="settings-row">
                <label>Speed</label>
                <SliderRow value={effects.flickerSpeed} min={0.01} max={0.15} step={0.01}
                    label={`${effects.flickerSpeed.toFixed(2)}s`}
                    onChange={(v) => onChange({ flickerSpeed: v })} disabled={!effects.flicker} />
            </div>
        </div>
        <div className="settings-section">
            <div className="settings-section-title">Glow</div>
            <div className="settings-row">
                <label>Enable</label>
                <Toggle checked={effects.glow} onChange={(v) => onChange({ glow: v })} />
            </div>
            <div className="settings-row">
                <label>Intensity</label>
                <SliderRow value={effects.glowIntensity} min={0.1} max={2.0} step={0.1}
                    label={`${effects.glowIntensity.toFixed(1)}`}
                    onChange={(v) => onChange({ glowIntensity: v })} disabled={!effects.glow} />
            </div>
        </div>
        <div className="settings-section">
            <div className="settings-section-title">Noise</div>
            <div className="settings-row">
                <label>Enable</label>
                <Toggle checked={effects.noise} onChange={(v) => onChange({ noise: v })} />
            </div>
            <div className="settings-row">
                <label>Intensity</label>
                <SliderRow value={effects.noiseIntensity} min={0.01} max={0.3} step={0.01}
                    label={`${Math.round(effects.noiseIntensity * 100)}%`}
                    onChange={(v) => onChange({ noiseIntensity: v })} disabled={!effects.noise} />
            </div>
        </div>
    </div>
);
