import React, { useState, useEffect, useCallback } from 'react';
import { Shield, Wrench, Trash2, HelpCircle, Lightbulb } from 'lucide-react';
import { WriteToSession } from '../../wailsjs/go/main/PTYManager';
import { ConfirmModal } from './ConfirmModal';
import './BottomBar.css';

interface BottomBarProps {
    sessionId: string;
    isReadOnly: boolean;
    isSudo: boolean;
    onSudoToggle: (enabled: boolean) => void;
}

const TIPS = [
    "💡 Right-click the terminal to insert a file or folder path!",
    "💡 Double-click a tab to rename it.",
    "💡 Right-click a tab to lock it (disable input).",
    "💡 Ctrl+F opens the terminal search bar.",
    "💡 Links in terminal output are clickable!",
    "💡 Highlighted text is auto-copied to your clipboard.",
    "💡 You can right-click a selected command to view its man page.",
    "💡 Drag the Settings panel to reposition it.",
];

const SHORTCUTS = [
    { label: 'Search', keys: ['Ctrl', 'F'] },
    { label: 'New Tab', keys: ['Ctrl', 'T'] },
    { label: 'Copy (auto)', keys: ['Select text'] },
    { label: 'Paste', keys: ['Right-click'] },
    { label: 'Close Search', keys: ['Esc'] },
];

export const BottomBar: React.FC<BottomBarProps> = ({ sessionId, isReadOnly, isSudo, onSudoToggle }) => {
    const [showShortcuts, setShowShortcuts] = useState(false);
    const [showClearConfirm, setShowClearConfirm] = useState(false);
    const [tipIndex, setTipIndex] = useState(0);

    // Cycle tips inside the overlay only
    useEffect(() => {
        if (!showShortcuts) return;
        const interval = setInterval(() => {
            setTipIndex(prev => (prev + 1) % TIPS.length);
        }, 6000);
        return () => clearInterval(interval);
    }, [showShortcuts]);

    // Close shortcuts overlay on outside click
    useEffect(() => {
        if (!showShortcuts) return;
        const handleClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            if (!target.closest('.shortcuts-overlay') && !target.closest('.bb-btn-shortcuts')) {
                setShowShortcuts(false);
            }
        };
        setTimeout(() => document.addEventListener('click', handleClick), 0);
        return () => document.removeEventListener('click', handleClick);
    }, [showShortcuts]);

    const handleSudoToggle = useCallback(() => {
        if (isReadOnly) return;
        const newState = !isSudo;
        onSudoToggle(newState);

        if (newState) {
            // Toggling ON: go to start of line (Ctrl+A), type "sudo ", go to end (Ctrl+E)
            WriteToSession(sessionId, '\x01sudo \x05');
        } else {
            // Toggling OFF: go to start of line (Ctrl+A), delete "sudo " (5 chars forward via escape sequences)
            // \x1b[3~ is the Delete key in xterm — we send it 5 times to remove "sudo "
            const deleteForward = '\x1b[3~'.repeat(5);
            WriteToSession(sessionId, '\x01' + deleteForward + '\x05');
        }
    }, [isSudo, isReadOnly, sessionId, onSudoToggle]);

    const handleClear = useCallback(() => {
        WriteToSession(sessionId, 'clear\r');
        setShowClearConfirm(false);
    }, [sessionId]);

    return (
        <>
            <div className="bottom-bar">
                <div className="bottom-bar-left">
                    {/* Sudo Toggle */}
                    <button
                        className={`bb-btn ${isSudo ? 'sudo-on' : 'sudo-off'} ${isReadOnly ? 'disabled' : ''}`}
                        onClick={handleSudoToggle}
                        title={isSudo ? 'Sudo mode active — click to disable' : 'Enable sudo mode'}
                    >
                        {isSudo && <span className="sudo-dot" />}
                        <Shield size={13} />
                        <span>sudo</span>
                    </button>

                    <div className="bb-separator" />

                    {/* Clear Terminal */}
                    <button
                        className={`bb-btn ${isReadOnly ? 'disabled' : ''}`}
                        onClick={() => !isReadOnly && setShowClearConfirm(true)}
                        title="Clear terminal"
                    >
                        <Trash2 size={13} />
                        <span>Clear</span>
                    </button>

                    <div className="bb-separator" />

                    {/* Command Constructor — placeholder */}
                    <button
                        className="bb-btn disabled"
                        title="Command Constructor (coming soon)"
                    >
                        <Wrench size={13} />
                        <span>Constructor</span>
                    </button>
                </div>

                <div className="bottom-bar-right">
                    {/* Shortcuts / Help */}
                    <button
                        className="bb-btn bb-btn-shortcuts"
                        onClick={() => setShowShortcuts(prev => !prev)}
                        title="Keyboard shortcuts & tips"
                    >
                        <HelpCircle size={13} />
                    </button>
                </div>

                {/* Shortcuts Overlay */}
                {showShortcuts && (
                    <div className="shortcuts-overlay">
                        <h4>Keyboard Shortcuts</h4>
                        {SHORTCUTS.map((s, i) => (
                            <div className="shortcut-row" key={i}>
                                <span className="label">{s.label}</span>
                                <span className="keys">
                                    {s.keys.map((k, j) => (
                                        <span key={j} className="shortcut-key">{k}</span>
                                    ))}
                                </span>
                            </div>
                        ))}
                        <div className="tip-section">
                            <div className="tip-text">
                                <Lightbulb size={13} className="tip-icon" />
                                <span>{TIPS[tipIndex]}</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <ConfirmModal
                isOpen={showClearConfirm}
                title="Clear Terminal"
                message="This will clear all visible terminal output. Your command history is unaffected."
                onConfirm={handleClear}
                onCancel={() => setShowClearConfirm(false)}
            />
        </>
    );
};
