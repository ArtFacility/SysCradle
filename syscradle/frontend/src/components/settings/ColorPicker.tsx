import React from 'react';

interface ColorPickerProps {
    label: string;
    value: string;
    onChange: (color: string) => void;
    compact?: boolean;
}

export const ColorPicker: React.FC<ColorPickerProps> = ({ label, value, onChange, compact = false }) => {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: compact ? '6px' : '10px' }}>
            <div style={{ position: 'relative', width: compact ? '24px' : '32px', height: compact ? '24px' : '32px', flexShrink: 0 }}>
                <input
                    type="color"
                    value={value || '#000000'}
                    onChange={(e) => onChange(e.target.value)}
                    style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        borderRadius: '4px',
                        backgroundColor: 'transparent',
                    }}
                />
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '4px',
                    backgroundColor: value || '#000000',
                    border: '1px solid rgba(255,255,255,0.15)',
                    pointerEvents: 'none',
                }} />
            </div>
            {!compact && (
                <input
                    type="text"
                    value={value || ''}
                    onChange={(e) => {
                        const v = e.target.value;
                        if (v.match(/^#[0-9a-fA-F]{0,6}$/)) {
                            onChange(v);
                        }
                    }}
                    onBlur={(e) => {
                        const v = e.target.value;
                        if (!v.match(/^#[0-9a-fA-F]{6}$/)) {
                            onChange(value); // revert invalid
                        }
                    }}
                    placeholder="#000000"
                    className="settings-input"
                    style={{ width: '90px', fontFamily: 'monospace', fontSize: '12px' }}
                />
            )}
        </div>
    );
};
