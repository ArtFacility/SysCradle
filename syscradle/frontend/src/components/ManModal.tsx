import React from 'react';
import { X } from 'lucide-react';

interface ManModalProps {
    isOpen: boolean;
    title: string;
    content: string;
    onClose: () => void;
}

export const ManModal: React.FC<ManModalProps> = ({ isOpen, title, content, onClose }) => {
    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 10000
        }} onClick={onClose}>
            <div style={{
                backgroundColor: 'var(--topbar-bg)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                width: '80%', maxWidth: '800px', height: '80vh',
                display: 'flex', flexDirection: 'column',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.8)',
                overflow: 'hidden'
            }} onClick={e => e.stopPropagation()}>
                <div style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '12px 20px', borderBottom: '1px solid var(--border)',
                    backgroundColor: 'rgba(0,0,0,0.2)'
                }}>
                    <h3 style={{ margin: 0, color: 'var(--text-main)', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        Manual Page: <span style={{ color: 'var(--accent)' }}>{title}</span>
                    </h3>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--topbar-text)', cursor: 'pointer' }}>
                        <X size={20} />
                    </button>
                </div>
                
                <div style={{
                    flex: 1, padding: '20px', overflowY: 'auto',
                    backgroundColor: 'var(--bg-terminal)',
                    color: 'var(--text-main)'
                }} className="custom-scrollbar">
                    <pre style={{
                        margin: 0,
                        fontFamily: 'inherit',
                        fontSize: '14px',
                        whiteSpace: 'pre-wrap',
                        wordWrap: 'break-word',
                        lineHeight: 1.4
                    }}>
                        {content}
                    </pre>
                </div>
            </div>
        </div>
    );
};
