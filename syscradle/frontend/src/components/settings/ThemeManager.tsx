import React, { useState, useEffect } from 'react';
import { main } from '../../../wailsjs/go/models';
import { SaveTheme, ListThemes, DeleteTheme, ExportTheme, ImportTheme } from '../../../wailsjs/go/main/App';
import { Save, Trash2, Download, Upload, Plus } from 'lucide-react';

interface ThemeManagerProps {
    currentTheme: main.ThemeConfig;
    onApplyTheme: (theme: main.ThemeConfig) => void;
}

// Built-in presets
const BUILTIN_THEMES: main.ThemeConfig[] = [
    {
        name: "Default Dark",
        background: "#161b22", foreground: "#c9d1d9", cursor: "#58a6ff",
        black: "#484f58", red: "#ff7b72", green: "#3fb950", yellow: "#d29922",
        blue: "#58a6ff", magenta: "#bc8cff", cyan: "#39d353", white: "#b1bac4",
        brightBlack: "#6e7681", brightRed: "#ffa198", brightGreen: "#56d364",
        brightYellow: "#e3b341", brightBlue: "#79c0ff", brightMagenta: "#d2a8ff",
        brightCyan: "#56d364", brightWhite: "#f0f6fc",
        topBarBackground: "#0d1117", topBarText: "#c9d1d9", accentColor: "#58a6ff",
        borderColor: "#30363d", linkColor: "#58a6ff", selectionBg: "#264f78", selectionFg: "#ffffff",
    } as main.ThemeConfig,
    {
        name: "Dracula",
        background: "#282a36", foreground: "#f8f8f2", cursor: "#bd93f9",
        black: "#21222c", red: "#ff5555", green: "#50fa7b", yellow: "#f1fa8c",
        blue: "#bd93f9", magenta: "#ff79c6", cyan: "#8be9fd", white: "#f8f8f2",
        brightBlack: "#6272a4", brightRed: "#ff6e6e", brightGreen: "#69ff94",
        brightYellow: "#ffffa5", brightBlue: "#d6acff", brightMagenta: "#ff92df",
        brightCyan: "#a4ffff", brightWhite: "#ffffff",
        topBarBackground: "#1e1f29", topBarText: "#f8f8f2", accentColor: "#bd93f9",
        borderColor: "#44475a", linkColor: "#8be9fd", selectionBg: "#44475a", selectionFg: "#f8f8f2",
    } as main.ThemeConfig,
    {
        name: "Nord",
        background: "#2e3440", foreground: "#d8dee9", cursor: "#88c0d0",
        black: "#3b4252", red: "#bf616a", green: "#a3be8c", yellow: "#ebcb8b",
        blue: "#81a1c1", magenta: "#b48ead", cyan: "#88c0d0", white: "#e5e9f0",
        brightBlack: "#4c566a", brightRed: "#bf616a", brightGreen: "#a3be8c",
        brightYellow: "#ebcb8b", brightBlue: "#81a1c1", brightMagenta: "#b48ead",
        brightCyan: "#8fbcbb", brightWhite: "#eceff4",
        topBarBackground: "#242933", topBarText: "#d8dee9", accentColor: "#88c0d0",
        borderColor: "#3b4252", linkColor: "#88c0d0", selectionBg: "#434c5e", selectionFg: "#eceff4",
    } as main.ThemeConfig,
    {
        name: "Catppuccin Macchiato",
        background: "#24273a", foreground: "#cad3f5", cursor: "#f4dbd6",
        black: "#494d64", red: "#ed8796", green: "#a6da95", yellow: "#eed49f",
        blue: "#8aadf4", magenta: "#f5bde6", cyan: "#8bd5ca", white: "#b8c0e0",
        brightBlack: "#5b6078", brightRed: "#ed8796", brightGreen: "#a6da95",
        brightYellow: "#eed49f", brightBlue: "#8aadf4", brightMagenta: "#f5bde6",
        brightCyan: "#8bd5ca", brightWhite: "#a5adcb",
        topBarBackground: "#1e2030", topBarText: "#cad3f5", accentColor: "#8aadf4",
        borderColor: "#363a4f", linkColor: "#8bd5ca", selectionBg: "#363a4f", selectionFg: "#cad3f5",
    } as main.ThemeConfig,
];

export const ThemeManager: React.FC<ThemeManagerProps> = ({ currentTheme, onApplyTheme }) => {
    const [savedThemes, setSavedThemes] = useState<main.ThemeConfig[]>([]);
    const [saveName, setSaveName] = useState('');
    const [showSave, setShowSave] = useState(false);
    const [showImport, setShowImport] = useState(false);
    const [importJson, setImportJson] = useState('');
    const [importError, setImportError] = useState('');

    const refreshThemes = () => {
        ListThemes().then((themes) => setSavedThemes(themes || []));
    };

    useEffect(() => { refreshThemes(); }, []);

    const handleSave = async () => {
        if (!saveName.trim()) return;
        const themeToSave = { ...currentTheme, name: saveName.trim() } as main.ThemeConfig;
        await SaveTheme(themeToSave);
        setSaveName('');
        setShowSave(false);
        refreshThemes();
    };

    const handleDelete = async (name: string) => {
        await DeleteTheme(name);
        refreshThemes();
    };

    const handleExport = async () => {
        try {
            const json = await ExportTheme(currentTheme);
            await navigator.clipboard.writeText(json);
        } catch { /* silent */ }
    };

    const handleImport = async () => {
        setImportError('');
        try {
            const theme = await ImportTheme(importJson);
            onApplyTheme(theme);
            setShowImport(false);
            setImportJson('');
        } catch {
            setImportError('Invalid JSON');
        }
    };

    return (
        <div>
            {/* Built-in presets */}
            <div className="settings-section">
                <div className="settings-section-title">Presets</div>
                {BUILTIN_THEMES.map((t) => (
                    <div key={t.name}
                        className={`theme-card ${currentTheme.name === t.name ? 'active' : ''}`}
                        onClick={() => onApplyTheme(t)}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div className="theme-card-colors">
                                <div className="theme-card-swatch" style={{ background: t.background }} />
                                <div className="theme-card-swatch" style={{ background: t.foreground }} />
                                <div className="theme-card-swatch" style={{ background: t.cursor }} />
                                <div className="theme-card-swatch" style={{ background: t.red }} />
                                <div className="theme-card-swatch" style={{ background: t.green }} />
                                <div className="theme-card-swatch" style={{ background: t.blue }} />
                            </div>
                            <span style={{ fontSize: '13px' }}>{t.name}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Saved themes */}
            <div className="settings-section">
                <div className="settings-section-title">Saved Themes</div>
                {savedThemes.length === 0 && (
                    <div style={{ color: 'var(--text-muted)', fontSize: '12px', padding: '8px 0' }}>
                        No saved themes yet. Customize colors and save your theme below.
                    </div>
                )}
                {savedThemes.map((t) => (
                    <div key={t.name}
                        className={`theme-card ${currentTheme.name === t.name ? 'active' : ''}`}
                        onClick={() => onApplyTheme(t)}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div className="theme-card-colors">
                                <div className="theme-card-swatch" style={{ background: t.background }} />
                                <div className="theme-card-swatch" style={{ background: t.foreground }} />
                                <div className="theme-card-swatch" style={{ background: t.cursor }} />
                            </div>
                            <span style={{ fontSize: '13px' }}>{t.name}</span>
                        </div>
                        <div className="theme-card-actions">
                            <button onClick={(e) => { e.stopPropagation(); handleDelete(t.name); }}
                                title="Delete"><Trash2 size={14} /></button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Actions */}
            <div className="settings-section">
                <div className="settings-section-title">Actions</div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button className="settings-btn" onClick={() => setShowSave(!showSave)}>
                        <Save size={14} /> Save Current
                    </button>
                    <button className="settings-btn" onClick={handleExport}>
                        <Download size={14} /> Export to Clipboard
                    </button>
                    <button className="settings-btn" onClick={() => setShowImport(!showImport)}>
                        <Upload size={14} /> Import from JSON
                    </button>
                </div>

                {showSave && (
                    <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                        <input className="settings-input" value={saveName}
                            onChange={(e) => setSaveName(e.target.value)}
                            placeholder="Theme name..." style={{ flex: 1 }}
                            onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); }}
                        />
                        <button className="settings-btn settings-btn-primary" onClick={handleSave}>
                            <Plus size={14} /> Save
                        </button>
                    </div>
                )}

                {showImport && (
                    <div style={{ marginTop: '10px' }}>
                        <textarea className="settings-input" value={importJson}
                            onChange={(e) => setImportJson(e.target.value)}
                            placeholder='Paste theme JSON here...'
                            style={{ width: '100%', height: '80px', resize: 'vertical', fontFamily: 'monospace', fontSize: '11px' }}
                        />
                        {importError && <div style={{ color: '#f85149', fontSize: '11px', marginTop: '4px' }}>{importError}</div>}
                        <button className="settings-btn settings-btn-primary" style={{ marginTop: '6px' }}
                            onClick={handleImport}>Apply Imported Theme</button>
                    </div>
                )}
            </div>
        </div>
    );
};
