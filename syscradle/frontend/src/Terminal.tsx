import { useEffect, useRef, useState } from "react";
import { Terminal as XTerm } from "@xterm/xterm"
import { FitAddon } from "@xterm/addon-fit"
import { SearchAddon } from "@xterm/addon-search"
import { WebLinksAddon } from "@xterm/addon-web-links"
import { LigaturesAddon } from "@xterm/addon-ligatures"
import { ImageAddon } from "@xterm/addon-image"
import "@xterm/xterm/css/xterm.css"
import "./TerminalEffects.css"

import { LoadFontFileAsBase64, SelectPathDialog, SelectDirectoryDialog, GetManPage } from "../wailsjs/go/main/App"
import { CreateSession, WriteToSession, ResizeSession } from "../wailsjs/go/main/PTYManager"
import { EventsOn, BrowserOpenURL } from "../wailsjs/runtime/runtime"
import { useSettings } from "./context/SettingsContext";
import { main } from "../wailsjs/go/models";
import { ContextMenu, ContextMenuItem } from "./components/ContextMenu";
import { ManModal } from "./components/ManModal";
import { ClipboardPaste, FilePlus, FolderPlus, BookOpen, Search } from "lucide-react";

/** Build xterm.js ITheme from our ThemeConfig */
function buildXtermTheme(theme: main.ThemeConfig) {
    return {
        background: theme.background || '#161b22',
        foreground: theme.foreground,
        cursor: theme.cursor,
        selectionBackground: theme.selectionBg,
        selectionForeground: theme.selectionFg,
        black: theme.black,
        red: theme.red,
        green: theme.green,
        yellow: theme.yellow,
        blue: theme.blue,
        magenta: theme.magenta,
        cyan: theme.cyan,
        white: theme.white,
        brightBlack: theme.brightBlack,
        brightRed: theme.brightRed,
        brightGreen: theme.brightGreen,
        brightYellow: theme.brightYellow,
        brightBlue: theme.brightBlue,
        brightMagenta: theme.brightMagenta,
        brightCyan: theme.brightCyan,
        brightWhite: theme.brightWhite,
    };
}

interface TerminalProps {
    sessionId: string;
    isActive: boolean;
    isReadOnly?: boolean;
}

export default function TerminalCanvas({ sessionId, isActive, isReadOnly }: TerminalProps) {
    const terminalRef = useRef<HTMLDivElement>(null);
    const { config } = useSettings();
    const [termInstance, setTermInstance] = useState<XTerm | null>(null);
    const searchAddonRef = useRef<SearchAddon | null>(null);
    const fitAddonRef = useRef<FitAddon | null>(null);
    const isInitialized = useRef(false);

    const [isSearching, setIsSearching] = useState(false);
    const [searchText, setSearchText] = useState("");

    const [contextMenu, setContextMenu] = useState<{ x: number, y: number, items: ContextMenuItem[] } | null>(null);
    const [manContent, setManContent] = useState<{ title: string, content: string } | null>(null);

    useEffect(() => {
        if (!config || isInitialized.current) return;
        isInitialized.current = true;

        const term = new XTerm({
            cursorBlink: true,
            fontFamily: config.fontFamily,
            fontSize: config.fontSize,
            scrollback: config.scrollback,
            allowProposedApi: true,
            theme: buildXtermTheme(config.theme),
            disableStdin: isReadOnly,
        });

        const fitAddon = new FitAddon();
        fitAddonRef.current = fitAddon;
        const searchAddon = new SearchAddon();
        searchAddonRef.current = searchAddon;
        const ligaturesAddon = new LigaturesAddon();
        
        term.loadAddon(fitAddon);
        term.loadAddon(searchAddon);
        term.loadAddon(new WebLinksAddon((_event, uri) => BrowserOpenURL(uri)));

        if (terminalRef.current) {
            term.open(terminalRef.current)
            term.loadAddon(ligaturesAddon);
            term.loadAddon(new ImageAddon());
            fitAddon.fit();

            term.onSelectionChange(() => {
                const selection = term.getSelection();
                if (selection) {
                    navigator.clipboard.writeText(selection);
                    window.dispatchEvent(new CustomEvent('terminal-copied'));
                }
            });

            CreateSession(sessionId, term.cols, term.rows).then(() => {
                EventsOn("pty-data-" + sessionId, (data: string) => {
                    term.write(data);
                });
                term.onData((data) => {
                    WriteToSession(sessionId, data);
                });
            }).catch((err: any) => {
                term.write(`\r\nError starting shell: ${err}\r\n`);
            });
        }
        
        setTermInstance(term);

        const handleResize = () => {
            fitAddon.fit();
            if (term) {
                ResizeSession(sessionId, term.cols, term.rows);
            }
        };
        window.addEventListener('resize', handleResize);

        const handleContextMenu = async (e: MouseEvent) => {
            e.preventDefault();
            
            const selection = term.getSelection().trim();
            const items: ContextMenuItem[] = [];

            if (selection) {
                items.push({
                    label: `Explain '${selection.length > 15 ? selection.substring(0, 15) + '...' : selection}'`,
                    icon: <BookOpen size={14} />,
                    action: async () => {
                        try {
                            const manText = await GetManPage(selection);
                            if (manText && manText.trim().length > 0) {
                                setManContent({ title: selection, content: manText });
                            } else {
                                throw new Error("Empty man page");
                            }
                        } catch (err) {
                            // Fallback to web search if man page fails
                            BrowserOpenURL("https://google.com/search?q=" + encodeURIComponent(selection + " linux command"));
                        }
                    }
                });
                items.push({
                    label: `Search Google`,
                    icon: <Search size={14} />,
                    action: () => BrowserOpenURL("https://google.com/search?q=" + encodeURIComponent(selection))
                });
                items.push({
                    label: `Search Arch Wiki`,
                    icon: <Search size={14} />,
                    action: () => BrowserOpenURL("https://wiki.archlinux.org/index.php?search=" + encodeURIComponent(selection))
                });
            }

            if (!isReadOnly) {
                items.push({
                    label: 'Paste',
                    icon: <ClipboardPaste size={14} />,
                    action: async () => {
                        try {
                            const text = await navigator.clipboard.readText();
                            if (text) WriteToSession(sessionId, text);
                        } catch (err) {
                            console.error("Failed to read clipboard contents: ", err);
                        }
                    }
                });
                items.push({
                    label: 'Insert Path',
                    icon: <FilePlus size={14} />,
                    action: async () => {
                        try {
                            const path = await SelectPathDialog();
                            if (path) {
                                const escapedPath = path.replace(/ /g, "\\ ");
                                WriteToSession(sessionId, escapedPath);
                                setTimeout(() => term.focus(), 100);
                            }
                        } catch (err) {
                            console.error("Failed to open file dialog: ", err);
                        }
                    }
                });
                items.push({
                    label: 'Insert Folder Path',
                    icon: <FolderPlus size={14} />,
                    action: async () => {
                        try {
                            const path = await SelectDirectoryDialog();
                            if (path) {
                                const escapedPath = path.replace(/ /g, "\\ ");
                                WriteToSession(sessionId, escapedPath);
                                setTimeout(() => term.focus(), 100);
                            }
                        } catch (err) {
                            console.error("Failed to open directory dialog: ", err);
                        }
                    }
                });
            }

            if (items.length > 0) {
                setContextMenu({ x: e.clientX, y: e.clientY, items });
            }
        };
        terminalRef.current?.addEventListener('contextmenu', handleContextMenu);

        // Load custom font if URL is set
        if (config.fontUrl) {
            loadCustomFont(config.fontUrl);
        }

        return () => {
            window.removeEventListener('resize', handleResize);
            terminalRef.current?.removeEventListener('contextmenu', handleContextMenu);
            term.dispose();
            isInitialized.current = false;
        };
    }, [!!config]); // Only run cleanup/init when config switches from null to object

    useEffect(() => {
        if (termInstance && config) {
            termInstance.options.theme = buildXtermTheme(config.theme);
            termInstance.options.fontFamily = config.fontFamily;
            termInstance.options.fontSize = config.fontSize;
            termInstance.options.scrollback = config.scrollback;
            termInstance.options.disableStdin = isReadOnly;
            // Refit after config changes so terminal fills available space
            setTimeout(() => fitAddonRef.current?.fit(), 50);
        }
    }, [config, termInstance, isReadOnly]);

    useEffect(() => {
        if (isActive) {
            // Slight delay ensures DOM is fully visible before calculation
            setTimeout(() => {
                fitAddonRef.current?.fit();
                if (termInstance) {
                    ResizeSession(sessionId, termInstance.cols, termInstance.rows);
                    if (!isReadOnly) {
                        termInstance.focus();
                    }
                }
            }, 50);
        }
    }, [isActive, sessionId, termInstance, isReadOnly]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
                e.preventDefault();
                setIsSearching(true);
            } else if (e.key === 'Escape' && isSearching) {
                setIsSearching(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isSearching]);

    // Build effects classes + CSS vars
    const effectClasses: string[] = ['terminal-effects-wrapper'];
    const effectVars: Record<string, string> = {};
    if (config?.effects) {
        const fx = config.effects;
        if (fx.scanlines) {
            effectClasses.push('fx-scanlines');
            effectVars['--fx-scanlines-alpha'] = String(fx.scanlinesAlpha);
        }
        if (fx.flicker) {
            effectClasses.push('fx-flicker');
            effectVars['--fx-flicker-speed'] = `${Math.max(0.5, 10 - fx.flickerSpeed * 60)}s`;
        }
        if (fx.glow) {
            effectClasses.push('fx-glow');
            effectVars['--fx-glow-intensity'] = String(fx.glowIntensity);
            effectVars['--fx-glow-color'] = config.theme?.accentColor || '#58a6ff';
        }
        if (fx.noise) {
            effectClasses.push('fx-noise');
            effectVars['--fx-noise-intensity'] = String(fx.noiseIntensity);
        }
    }

    const termBg = config?.theme?.background || 'var(--bg-terminal)';

    return (
        <div style={{ position: 'relative', width: "100%", height: "100%" }}>
            {isSearching && (
                <div style={{
                    position: 'absolute', top: 10, right: 20, zIndex: 100,
                    display: 'flex', gap: '5px', backgroundColor: 'var(--bg-dark)',
                    padding: '8px', borderRadius: '6px', border: '1px solid var(--border)',
                    alignItems: 'center'
                }}>
                    <input 
                        autoFocus
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                searchAddonRef.current?.findNext(searchText);
                            } else if (e.key === 'Escape') {
                                setIsSearching(false);
                            }
                        }}
                        placeholder="Search terminal..."
                        style={{ backgroundColor: 'transparent', border: 'none', color: 'var(--text-main)', outline: 'none', width: '150px' }}
                    />
                    <button onClick={() => searchAddonRef.current?.findPrevious(searchText)} style={{ background: 'transparent', border: 'none', color: 'var(--text-main)', cursor: 'pointer', padding: '0 5px' }}>↑</button>
                    <button onClick={() => searchAddonRef.current?.findNext(searchText)} style={{ background: 'transparent', border: 'none', color: 'var(--text-main)', cursor: 'pointer', padding: '0 5px' }}>↓</button>
                    <button onClick={() => setIsSearching(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-main)', cursor: 'pointer', padding: '0 5px', marginLeft: '5px' }}>✕</button>
                </div>
            )}
            <div
                className={effectClasses.join(' ')}
                style={{ ...effectVars as any, backgroundColor: termBg }}
            >
                <div ref={terminalRef} style={{
                    width: "100%", height: "100%",
                    boxSizing: "border-box",
                    opacity: isReadOnly ? 0.6 : 1,
                    transition: 'opacity 0.2s'
                }} />
            </div>

            {contextMenu && (
                <ContextMenu 
                    x={contextMenu.x} 
                    y={contextMenu.y} 
                    items={contextMenu.items} 
                    onClose={() => {
                        setContextMenu(null);
                        if (!isReadOnly) termInstance?.focus();
                    }} 
                />
            )}

            <ManModal 
                isOpen={manContent !== null} 
                title={manContent?.title || ""} 
                content={manContent?.content || ""} 
                onClose={() => setManContent(null)} 
            />
        </div>
    );
}

/** Load a custom font from URL */
async function loadCustomFont(url: string) {
    try {
        let loadUrl = url;
        if (url.includes('fonts.google.com/share?selection.family=')) {
            const match = url.match(/selection\.family=([^&]+)/);
            if (match) {
                const families = match[1].split('|');
                const params = families.map(f => `family=${f}`).join('&');
                loadUrl = `https://fonts.googleapis.com/css2?${params}&display=swap`;
            }
        }

        if (!loadUrl.startsWith('http') && !loadUrl.startsWith('data:')) {
            loadUrl = await LoadFontFileAsBase64(loadUrl);
        }

        if (loadUrl.includes('fonts.googleapis.com')) {
            const existing = document.getElementById('custom-font-style');
            if (existing) existing.remove();
            const link = document.createElement('link');
            link.id = 'custom-font-style';
            link.rel = 'stylesheet';
            link.href = loadUrl;
            document.head.appendChild(link);
        } else {
            const fontFace = new FontFace('CustomTerminalFont', `url(${loadUrl})`);
            await fontFace.load();
            (document.fonts as any).add(fontFace);
        }
    } catch (err) {
        console.error('Failed to load custom font:', err);
    }
}