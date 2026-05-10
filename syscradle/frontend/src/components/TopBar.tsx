import React, { useState, useEffect, useRef } from 'react';
import { Settings, Plus, X } from 'lucide-react';
import { SettingsModal } from './SettingsModal';
import { ConfirmModal } from './ConfirmModal';
import { ContextMenu, ContextMenuItem } from './ContextMenu';
import { TabData } from '../App';
import { Lock, Unlock, Edit2, XCircle } from 'lucide-react';

interface TopBarProps {
    tabs: TabData[];
    activeTabId: string;
    onTabSelect: (id: string) => void;
    onTabClose: (id: string) => void;
    onTabRename: (id: string, newName: string) => void;
    onTabCreate: () => void;
    onToggleReadOnly: (id: string) => void;
}

export const TopBar: React.FC<TopBarProps> = ({ tabs, activeTabId, onTabSelect, onTabClose, onTabRename, onTabCreate, onToggleReadOnly }) => {
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [showCopied, setShowCopied] = useState(false);
    
    // Tab states
    const [editingTabId, setEditingTabId] = useState<string | null>(null);
    const [editValue, setEditValue] = useState('');
    const editInputRef = useRef<HTMLInputElement>(null);

    // Confirm close modal state
    const [confirmCloseId, setConfirmCloseId] = useState<string | null>(null);

    // Context menu state
    const [contextMenu, setContextMenu] = useState<{ x: number, y: number, tabId: string } | null>(null);

    useEffect(() => {
        const handleCopy = () => {
            setShowCopied(true);
            setTimeout(() => setShowCopied(false), 2000);
        };
        window.addEventListener('terminal-copied', handleCopy);
        return () => window.removeEventListener('terminal-copied', handleCopy);
    }, []);

    useEffect(() => {
        if (editingTabId && editInputRef.current) {
            editInputRef.current.focus();
            editInputRef.current.select();
        }
    }, [editingTabId]);

    const handleRenameSubmit = (id: string) => {
        if (editValue.trim()) {
            onTabRename(id, editValue.trim());
        }
        setEditingTabId(null);
    };

    return (
        <>
            <div style={{
                height: '40px',
                backgroundColor: 'var(--topbar-bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid var(--border)',
                userSelect: 'none'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', height: '100%', flex: 1, overflowX: 'auto', overflowY: 'hidden' }} className="custom-scrollbar-hidden">
                    <div style={{ fontWeight: 'bold', color: 'var(--accent)', padding: '0 15px', flexShrink: 0 }}>SysCradle</div>
                    
                    <div style={{ display: 'flex', height: '100%', alignItems: 'center' }}>
                        {tabs.map(tab => {
                            const isActive = tab.id === activeTabId;
                            const isEditing = tab.id === editingTabId;
                            
                            return (
                                <div 
                                    key={tab.id}
                                    onClick={() => !isEditing && onTabSelect(tab.id)}
                                    onDoubleClick={() => {
                                        setEditingTabId(tab.id);
                                        setEditValue(tab.title);
                                    }}
                                    onContextMenu={(e) => {
                                        e.preventDefault();
                                        setContextMenu({ x: e.clientX, y: e.clientY, tabId: tab.id });
                                    }}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        height: '100%',
                                        padding: '0 12px',
                                        borderRight: '1px solid var(--border)',
                                        backgroundColor: isActive ? 'var(--bg-terminal)' : 'transparent',
                                        color: isActive ? 'var(--text-main)' : 'var(--topbar-text)',
                                        cursor: 'pointer',
                                        minWidth: '100px',
                                        maxWidth: '200px',
                                        position: 'relative'
                                    }}
                                >
                                    {isEditing ? (
                                        <input 
                                            ref={editInputRef}
                                            value={editValue}
                                            onChange={e => setEditValue(e.target.value)}
                                            onBlur={() => handleRenameSubmit(tab.id)}
                                            onKeyDown={e => {
                                                if (e.key === 'Enter') handleRenameSubmit(tab.id);
                                                if (e.key === 'Escape') setEditingTabId(null);
                                            }}
                                            style={{
                                                background: 'transparent',
                                                border: 'none',
                                                color: 'var(--text-main)',
                                                outline: 'none',
                                                width: '100%',
                                                fontFamily: 'inherit',
                                                fontSize: '13px'
                                            }}
                                        />
                                    ) : (
                                        <div style={{ 
                                            flex: 1, 
                                            overflow: 'hidden', 
                                            textOverflow: 'ellipsis', 
                                            whiteSpace: 'nowrap',
                                            fontSize: '13px',
                                            opacity: isActive ? 1 : 0.7,
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '4px'
                                        }}>
                                            <span style={{
                                                width: 7,
                                                height: 7,
                                                borderRadius: '50%',
                                                backgroundColor: tab.state === 'running' ? '#e3b341' : '#3fb950',
                                                flexShrink: 0,
                                                boxShadow: tab.state === 'running'
                                                    ? '0 0 6px rgba(227, 179, 65, 0.5)'
                                                    : '0 0 4px rgba(63, 185, 80, 0.3)',
                                                transition: 'background-color 0.3s, box-shadow 0.3s'
                                            }} />
                                            {tab.isReadOnly && <Lock size={12} color="var(--topbar-text)" opacity={0.7} />}
                                            {tab.title}
                                        </div>
                                    )}
                                    
                                    {!isEditing && (
                                        <div 
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setConfirmCloseId(tab.id);
                                            }}
                                            style={{
                                                marginLeft: '8px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                opacity: 0.5,
                                                borderRadius: '3px',
                                                padding: '2px'
                                            }}
                                            onMouseEnter={e => e.currentTarget.style.opacity = '1'}
                                            onMouseLeave={e => e.currentTarget.style.opacity = '0.5'}
                                        >
                                            <X size={14} />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                        
                        <div 
                            onClick={onTabCreate}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                height: '100%',
                                padding: '0 12px',
                                cursor: 'pointer',
                                color: 'var(--topbar-text)',
                                opacity: 0.7
                            }}
                            onMouseEnter={e => e.currentTarget.style.opacity = '1'}
                            onMouseLeave={e => e.currentTarget.style.opacity = '0.7'}
                        >
                            <Plus size={16} />
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '0 15px', flexShrink: 0 }}>
                    {showCopied && <span style={{ color: 'var(--topbar-text)', fontSize: '12px', opacity: 0.7, transition: 'opacity 0.3s' }}>Copied!</span>}
                    <div
                        onClick={() => setIsSettingsOpen(true)}
                        style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                    >
                        <Settings size={18} color="var(--topbar-text)" />
                    </div>
                </div>
            </div>
            
            <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
            
            <ConfirmModal 
                isOpen={confirmCloseId !== null}
                title="Close Terminal"
                message="Are you sure you want to close this terminal session? Any running processes will be terminated."
                onConfirm={() => {
                    if (confirmCloseId) onTabClose(confirmCloseId);
                }}
                onCancel={() => setConfirmCloseId(null)}
            />

            {contextMenu && (
                <ContextMenu
                    x={contextMenu.x}
                    y={contextMenu.y}
                    onClose={() => setContextMenu(null)}
                    items={[
                        {
                            label: 'Rename',
                            icon: <Edit2 size={14} />,
                            action: () => {
                                setEditingTabId(contextMenu.tabId);
                                const tab = tabs.find(t => t.id === contextMenu.tabId);
                                if (tab) setEditValue(tab.title);
                            }
                        },
                        {
                            label: tabs.find(t => t.id === contextMenu.tabId)?.isReadOnly ? 'Unlock Terminal' : 'Lock Terminal',
                            icon: tabs.find(t => t.id === contextMenu.tabId)?.isReadOnly ? <Unlock size={14} /> : <Lock size={14} />,
                            action: () => onToggleReadOnly(contextMenu.tabId)
                        },
                        {
                            label: 'Close',
                            icon: <XCircle size={14} />,
                            danger: true,
                            action: () => setConfirmCloseId(contextMenu.tabId)
                        }
                    ]}
                />
            )}
        </>
    );
};
