import React from 'react';
import './SettingsModal.css';

interface ConfirmModalProps {
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({ isOpen, title, message, onConfirm, onCancel }) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onCancel} style={{ zIndex: 2000 }}>
            <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px', height: 'auto', padding: '20px' }}>
                <h2 style={{ marginTop: 0, color: 'var(--text-main)', fontSize: '18px' }}>{title}</h2>
                <p style={{ color: 'var(--text-main)', opacity: 0.8, fontSize: '14px', marginBottom: '24px' }}>
                    {message}
                </p>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button 
                        onClick={onCancel}
                        style={{
                            padding: '8px 16px',
                            backgroundColor: 'transparent',
                            border: '1px solid var(--border)',
                            color: 'var(--text-main)',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={() => {
                            onConfirm();
                            onCancel();
                        }}
                        style={{
                            padding: '8px 16px',
                            backgroundColor: 'var(--accent)',
                            border: 'none',
                            color: '#fff',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    );
};
