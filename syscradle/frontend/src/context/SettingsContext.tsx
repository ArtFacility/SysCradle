import React, { createContext, useContext, useEffect, useState } from 'react';
import { LoadConfig, SaveConfig } from '../../wailsjs/go/main/App';
import { main } from '../../wailsjs/go/models';

interface SettingsContextType {
    config: main.AppConfig | null;
    updateConfig: (newConfig: Partial<main.AppConfig>) => void;
    updateTheme: (themePartial: Partial<main.ThemeConfig>) => void;
    updateEffects: (effectsPartial: Partial<main.EffectsConfig>) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

/** Apply all theme-derived CSS variables to :root so the entire UI reacts. */
function applyCSSVariables(config: main.AppConfig) {
    const root = document.documentElement;
    const t = config.theme;

    root.style.setProperty('--bg-dark', t.topBarBackground || '#0d1117');
    root.style.setProperty('--bg-terminal', t.background || '#161b22');
    root.style.setProperty('--bg-surface', adjustBrightness(t.topBarBackground || '#0d1117', 15));
    root.style.setProperty('--bg-overlay', adjustBrightness(t.topBarBackground || '#0d1117', 25));
    root.style.setProperty('--text-main', t.foreground || '#c9d1d9');
    root.style.setProperty('--text-muted', adjustAlpha(t.foreground || '#c9d1d9', 0.6));
    root.style.setProperty('--text-bright', adjustBrightness(t.foreground || '#c9d1d9', 30));
    root.style.setProperty('--accent', t.accentColor || '#58a6ff');
    root.style.setProperty('--border', t.borderColor || '#30363d');
    root.style.setProperty('--link', t.linkColor || '#58a6ff');
    root.style.setProperty('--topbar-bg', t.topBarBackground || '#0d1117');
    root.style.setProperty('--topbar-text', t.topBarText || '#c9d1d9');
    root.style.setProperty('--selection-bg', t.selectionBg || '#264f78');
    root.style.setProperty('--selection-fg', t.selectionFg || '#ffffff');
}

/** Simple hex brightness adjuster */
function adjustBrightness(hex: string, amount: number): string {
    const c = hex.replace('#', '');
    const num = parseInt(c, 16);
    const r = Math.min(255, Math.max(0, ((num >> 16) & 0xFF) + amount));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0xFF) + amount));
    const b = Math.min(255, Math.max(0, (num & 0xFF) + amount));
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

/** Convert hex to rgba with alpha */
function adjustAlpha(hex: string, alpha: number): string {
    const c = hex.replace('#', '');
    const num = parseInt(c, 16);
    const r = (num >> 16) & 0xFF;
    const g = (num >> 8) & 0xFF;
    const b = num & 0xFF;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [config, setConfig] = useState<main.AppConfig | null>(null);

    useEffect(() => {
        LoadConfig().then((loadedConfig) => {
            setConfig(loadedConfig);
            applyCSSVariables(loadedConfig);
        });
    }, []);

    const updateConfig = (newConfig: Partial<main.AppConfig>) => {
        if (!config) return;

        const updatedConfig = { ...config, ...newConfig } as main.AppConfig;
        setConfig(updatedConfig);
        applyCSSVariables(updatedConfig);
        SaveConfig(updatedConfig);
    };

    const updateTheme = (themePartial: Partial<main.ThemeConfig>) => {
        if (!config) return;

        const updatedTheme = { ...config.theme, ...themePartial } as main.ThemeConfig;
        const updatedConfig = { ...config, theme: updatedTheme } as main.AppConfig;
        setConfig(updatedConfig);
        applyCSSVariables(updatedConfig);
        SaveConfig(updatedConfig);
    };

    const updateEffects = (effectsPartial: Partial<main.EffectsConfig>) => {
        if (!config) return;

        const updatedEffects = { ...config.effects, ...effectsPartial } as main.EffectsConfig;
        const updatedConfig = { ...config, effects: updatedEffects } as main.AppConfig;
        setConfig(updatedConfig);
        applyCSSVariables(updatedConfig);
        SaveConfig(updatedConfig);
    };

    return (
        <SettingsContext.Provider value={{ config, updateConfig, updateTheme, updateEffects }}>
            {children}
        </SettingsContext.Provider>
    );
};

export const useSettings = () => {
    const context = useContext(SettingsContext);
    if (context === undefined) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
};
