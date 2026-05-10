import React, { useState } from 'react';
import { SelectFontFile, LoadFontFileAsBase64 } from '../../../wailsjs/go/main/App';

const MONOSPACE_FONTS = [
    'monospace',
    '"Fira Code", monospace',
    '"JetBrains Mono", monospace',
    '"Cascadia Code", monospace',
    '"Source Code Pro", monospace',
    '"IBM Plex Mono", monospace',
    '"Ubuntu Mono", monospace',
    '"Roboto Mono", monospace',
    '"Inconsolata", monospace',
    '"Hack", monospace',
    '"Victor Mono", monospace',
    '"Iosevka", monospace',
    '"Monaspace Neon", monospace',
];

interface FontSelectorProps {
    fontFamily: string;
    fontUrl: string;
    fontSize: number;
    onFontFamilyChange: (family: string) => void;
    onFontUrlChange: (url: string) => void;
    onFontSizeChange: (size: number) => void;
}

export const FontSelector: React.FC<FontSelectorProps> = ({
    fontFamily,
    fontUrl,
    fontSize,
    onFontFamilyChange,
    onFontUrlChange,
    onFontSizeChange,
}) => {
    const [loadingFont, setLoadingFont] = useState(false);
    const [fontError, setFontError] = useState('');

    const handleFontUrlLoad = async (url: string) => {
        onFontUrlChange(url);
        if (!url.trim()) return;

        setLoadingFont(true);
        setFontError('');

        try {
            let loadUrl = url;

            // Parse Google Fonts share link
            if (url.includes('fonts.google.com/share?selection.family=')) {
                const match = url.match(/selection\.family=([^&]+)/);
                if (match) {
                    const families = match[1].split('|');
                    const params = families.map(f => `family=${f}`).join('&');
                    loadUrl = `https://fonts.googleapis.com/css2?${params}&display=swap`;
                }
            }

            if (!loadUrl.startsWith('http') && !loadUrl.startsWith('data:')) {
                // Attempt to load as local file path using base64 Go bridge
                loadUrl = await LoadFontFileAsBase64(loadUrl);
            }

            if (loadUrl.includes('fonts.googleapis.com')) {
                // Google Fonts CSS — inject as stylesheet
                const existing = document.getElementById('custom-font-style');
                if (existing) existing.remove();

                const link = document.createElement('link');
                link.id = 'custom-font-style';
                link.rel = 'stylesheet';
                link.href = loadUrl;
                document.head.appendChild(link);

                // Try to extract family name from URL
                const match = loadUrl.match(/family=([^:&]+)/);
                if (match) {
                    const family = decodeURIComponent(match[1]).replace(/\+/g, ' ');
                    onFontFamilyChange(`"${family}", monospace`);
                }
            } else {
                // Direct font file URL or base64 — load via FontFace API
                const fontFace = new FontFace('CustomTerminalFont', `url(${loadUrl})`);
                await fontFace.load();
                (document.fonts as any).add(fontFace);
                onFontFamilyChange('"CustomTerminalFont", monospace');
            }
        } catch (err: any) {
            setFontError(`Failed to load font: ${err.message || 'Unknown error'}`);
        } finally {
            setLoadingFont(false);
        }
    };

    const handleFilePick = async () => {
        try {
            const path = await SelectFontFile();
            if (path) {
                handleFontUrlLoad(path);
            }
        } catch (err: any) {
            setFontError(`Failed to pick file: ${err.message}`);
        }
    };

    return (
        <div>
            <div className="settings-section">
                <div className="settings-section-title">Font Family</div>
                <div className="settings-row">
                    <label>Preset</label>
                    <select
                        className="settings-select"
                        value={MONOSPACE_FONTS.includes(fontFamily) ? fontFamily : '__custom__'}
                        onChange={(e) => {
                            if (e.target.value !== '__custom__') {
                                onFontFamilyChange(e.target.value);
                            }
                        }}
                    >
                        {MONOSPACE_FONTS.map(f => (
                            <option key={f} value={f}>{f.replace(/"/g, '').split(',')[0]}</option>
                        ))}
                        {!MONOSPACE_FONTS.includes(fontFamily) && (
                            <option value="__custom__">Custom: {fontFamily.replace(/"/g, '').split(',')[0]}</option>
                        )}
                    </select>
                </div>

                <div className="settings-row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                    <label>Custom Font URL or File</label>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                        <input
                            type="text"
                            className="settings-input"
                            value={fontUrl}
                            onChange={(e) => onFontUrlChange(e.target.value)}
                            placeholder="https://... or local file path"
                            style={{ flex: 1 }}
                        />
                        <button
                            className="settings-btn"
                            onClick={handleFilePick}
                        >
                            Browse...
                        </button>
                        <button
                            className="settings-btn settings-btn-primary"
                            onClick={() => handleFontUrlLoad(fontUrl)}
                            disabled={loadingFont}
                        >
                            {loadingFont ? 'Loading...' : 'Load'}
                        </button>
                    </div>
                    {fontError && (
                        <div style={{ color: '#f85149', fontSize: '11px', marginTop: '4px' }}>{fontError}</div>
                    )}
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                        ⓘ Must be a monospace font. Supports Google Fonts URLs, share links, or local .ttf/.woff2 files.
                    </div>
                </div>
            </div>

            <div className="settings-section">
                <div className="settings-section-title">Font Size</div>
                <div className="settings-row">
                    <label>{fontSize}px</label>
                    <div className="settings-slider-row">
                        <input
                            type="range"
                            className="settings-slider"
                            min={8}
                            max={32}
                            step={1}
                            value={fontSize}
                            onChange={(e) => onFontSizeChange(parseInt(e.target.value))}
                        />
                        <span className="settings-slider-value">{fontSize}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
