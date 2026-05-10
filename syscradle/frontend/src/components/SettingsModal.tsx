import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useSettings } from '../context/SettingsContext';
import { X, Palette, Type, Monitor, Sparkles, Settings, SlidersHorizontal, Info } from 'lucide-react';
import { ColorPicker } from './settings/ColorPicker';
import { FontSelector } from './settings/FontSelector';
import { EffectsPanel } from './settings/EffectsPanel';
import { ThemeManager } from './settings/ThemeManager';
import { AboutPanel } from './settings/AboutPanel';
import { main } from '../../wailsjs/go/models';
import './SettingsModal.css';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

type TabId = 'theme' | 'colors' | 'typography' | 'ui-chrome' | 'effects' | 'behavior' | 'about';

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'theme', label: 'Theme', icon: <Palette size={16} /> },
    { id: 'colors', label: 'Colors', icon: <SlidersHorizontal size={16} /> },
    { id: 'typography', label: 'Typography', icon: <Type size={16} /> },
    { id: 'ui-chrome', label: 'UI Chrome', icon: <Monitor size={16} /> },
    { id: 'effects', label: 'Effects', icon: <Sparkles size={16} /> },
    { id: 'behavior', label: 'Behavior', icon: <Settings size={16} /> },
    { id: 'about', label: 'About', icon: <Info size={16} /> },
];

const ANSI_COLORS: { key: string; label: string }[] = [
    { key: 'black', label: 'Black' }, { key: 'red', label: 'Red' },
    { key: 'green', label: 'Green' }, { key: 'yellow', label: 'Yellow' },
    { key: 'blue', label: 'Blue' }, { key: 'magenta', label: 'Magenta' },
    { key: 'cyan', label: 'Cyan' }, { key: 'white', label: 'White' },
];

const ANSI_BRIGHT: { key: string; label: string }[] = [
    { key: 'brightBlack', label: 'Bright Blk' }, { key: 'brightRed', label: 'Bright Red' },
    { key: 'brightGreen', label: 'Bright Grn' }, { key: 'brightYellow', label: 'Bright Ylw' },
    { key: 'brightBlue', label: 'Bright Blu' }, { key: 'brightMagenta', label: 'Bright Mag' },
    { key: 'brightCyan', label: 'Bright Cyn' }, { key: 'brightWhite', label: 'Bright Wht' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
    const { config, updateConfig, updateTheme, updateEffects } = useSettings();
    const [activeTab, setActiveTab] = useState<TabId>('theme');

    // Dragging state
    const panelRef = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
    const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        if (!panelRef.current) return;
        const rect = panelRef.current.getBoundingClientRect();
        dragRef.current = { startX: e.clientX, startY: e.clientY, origX: rect.left, origY: rect.top };

        const handleMouseMove = (ev: MouseEvent) => {
            if (!dragRef.current) return;
            const dx = ev.clientX - dragRef.current.startX;
            const dy = ev.clientY - dragRef.current.startY;
            setPosition({ x: dragRef.current.origX + dx, y: dragRef.current.origY + dy });
        };

        const handleMouseUp = () => {
            dragRef.current = null;
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
    }, []);

    // Reset position when opened
    useEffect(() => {
        if (isOpen) setPosition(null);
    }, [isOpen]);

    if (!isOpen || !config) return null;

    const posStyle = position
        ? { left: position.x, top: position.y, transform: 'none' }
        : {};

    return (
        <div className="settings-overlay">
            <div ref={panelRef} className="settings-panel" style={posStyle}>
                {/* Left sidebar */}
                <div className="settings-sidebar">
                    <div className="settings-drag-handle" onMouseDown={handleMouseDown}>
                        <span className="title">Settings</span>
                    </div>
                    <div className="settings-sidebar-nav">
                        {TABS.map((tab) => (
                            <button key={tab.id}
                                className={`settings-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                                onClick={() => setActiveTab(tab.id)}
                            >
                                {tab.icon}
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Right content */}
                <div className="settings-content">
                    <div className="settings-drag-handle" onMouseDown={handleMouseDown}>
                        <span className="title">{TABS.find(t => t.id === activeTab)?.label}</span>
                        <button className="close-btn" onClick={onClose}><X size={16} /></button>
                    </div>
                    <div className="settings-content-scroll">
                        {activeTab === 'theme' && (
                            <ThemeManager
                                currentTheme={config.theme}
                                onApplyTheme={(theme) => updateConfig({ theme: theme })}
                            />
                        )}

                        {activeTab === 'colors' && (
                            <div>
                                <div className="settings-section">
                                    <div className="settings-section-title">Terminal Core</div>
                                    <div className="settings-row">
                                        <label>Background</label>
                                        <ColorPicker value={config.theme.background}
                                            onChange={(v) => updateTheme({ background: v })} label="" />
                                    </div>
                                    <div className="settings-row">
                                        <label>Foreground</label>
                                        <ColorPicker value={config.theme.foreground}
                                            onChange={(v) => updateTheme({ foreground: v })} label="" />
                                    </div>
                                    <div className="settings-row">
                                        <label>Cursor</label>
                                        <ColorPicker value={config.theme.cursor}
                                            onChange={(v) => updateTheme({ cursor: v })} label="" />
                                    </div>
                                    <div className="settings-row">
                                        <label>Selection BG</label>
                                        <ColorPicker value={config.theme.selectionBg}
                                            onChange={(v) => updateTheme({ selectionBg: v })} label="" />
                                    </div>
                                    <div className="settings-row">
                                        <label>Selection FG</label>
                                        <ColorPicker value={config.theme.selectionFg}
                                            onChange={(v) => updateTheme({ selectionFg: v })} label="" />
                                    </div>
                                </div>

                                <div className="settings-section">
                                    <div className="settings-section-title">ANSI Normal</div>
                                    <div className="color-grid">
                                        {ANSI_COLORS.map(({ key, label }) => (
                                            <div key={key} className="color-grid-item">
                                                <ColorPicker compact value={(config.theme as any)[key]}
                                                    onChange={(v) => updateTheme({ [key]: v })} label="" />
                                                <label>{label}</label>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="settings-section">
                                    <div className="settings-section-title">ANSI Bright</div>
                                    <div className="color-grid">
                                        {ANSI_BRIGHT.map(({ key, label }) => (
                                            <div key={key} className="color-grid-item">
                                                <ColorPicker compact value={(config.theme as any)[key]}
                                                    onChange={(v) => updateTheme({ [key]: v })} label="" />
                                                <label>{label}</label>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'typography' && (
                            <FontSelector
                                fontFamily={config.fontFamily}
                                fontUrl={config.fontUrl}
                                fontSize={config.fontSize}
                                onFontFamilyChange={(v) => updateConfig({ fontFamily: v })}
                                onFontUrlChange={(v) => updateConfig({ fontUrl: v })}
                                onFontSizeChange={(v) => updateConfig({ fontSize: v })}
                            />
                        )}

                        {activeTab === 'ui-chrome' && (
                            <div>
                                <div className="settings-section">
                                    <div className="settings-section-title">Top Bar</div>
                                    <div className="settings-row">
                                        <label>Background</label>
                                        <ColorPicker value={config.theme.topBarBackground}
                                            onChange={(v) => updateTheme({ topBarBackground: v })} label="" />
                                    </div>
                                    <div className="settings-row">
                                        <label>Text</label>
                                        <ColorPicker value={config.theme.topBarText}
                                            onChange={(v) => updateTheme({ topBarText: v })} label="" />
                                    </div>
                                </div>
                                <div className="settings-section">
                                    <div className="settings-section-title">Accent & Links</div>
                                    <div className="settings-row">
                                        <label>Accent Color</label>
                                        <ColorPicker value={config.theme.accentColor}
                                            onChange={(v) => updateTheme({ accentColor: v })} label="" />
                                    </div>
                                    <div className="settings-row">
                                        <label>Link Color</label>
                                        <ColorPicker value={config.theme.linkColor}
                                            onChange={(v) => updateTheme({ linkColor: v })} label="" />
                                    </div>
                                </div>
                                <div className="settings-section">
                                    <div className="settings-section-title">Borders</div>
                                    <div className="settings-row">
                                        <label>Border Color</label>
                                        <ColorPicker value={config.theme.borderColor}
                                            onChange={(v) => updateTheme({ borderColor: v })} label="" />
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'effects' && (
                            <EffectsPanel effects={config.effects} onChange={updateEffects} />
                        )}

                        {activeTab === 'behavior' && (
                            <div>
                                <div className="settings-section">
                                    <div className="settings-section-title">Terminal</div>
                                    <div className="settings-row">
                                        <label>Scrollback Lines</label>
                                        <input type="number" className="settings-input"
                                            value={config.scrollback}
                                            onChange={(e) => updateConfig({ scrollback: parseInt(e.target.value) || 50000 })}
                                            style={{ width: '120px' }}
                                        />
                                    </div>
                                </div>
                                <div className="settings-section">
                                    <div className="settings-section-title">Coming Soon</div>
                                    <div className="settings-placeholder">
                                        More behavior settings will appear here as features are added.
                                    </div>
                                </div>
                            </div>
                        )}
                        {activeTab === 'about' && (
                            <AboutPanel />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
