import React, { useEffect, useRef } from 'react';

export interface ContextMenuItem {
    label: string;
    icon?: React.ReactNode;
    action: () => void;
    disabled?: boolean;
    danger?: boolean;
}

interface ContextMenuProps {
    x: number;
    y: number;
    items: ContextMenuItem[];
    onClose: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, items, onClose }) => {
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                onClose();
            }
        };

        // Delay attaching to prevent immediate close on right click if event bubbles
        setTimeout(() => {
            window.addEventListener('click', handleClickOutside);
            window.addEventListener('contextmenu', handleClickOutside);
        }, 10);
        
        return () => {
            window.removeEventListener('click', handleClickOutside);
            window.removeEventListener('contextmenu', handleClickOutside);
        };
    }, [onClose]);

    // Ensure menu stays within window bounds
    const style: React.CSSProperties = {
        position: 'fixed',
        left: x,
        top: y,
        zIndex: 9999,
        backgroundColor: 'var(--bg-terminal)',
        border: '1px solid var(--border)',
        borderRadius: '6px',
        padding: '4px 0',
        minWidth: '160px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)',
        display: 'flex',
        flexDirection: 'column',
    };

    return (
        <div ref={menuRef} style={style} className="context-menu">
            {items.map((item, index) => (
                <div
                    key={index}
                    onClick={() => {
                        if (!item.disabled) {
                            item.action();
                            onClose();
                        }
                    }}
                    style={{
                        padding: '8px 16px',
                        cursor: item.disabled ? 'not-allowed' : 'pointer',
                        color: item.disabled ? 'var(--topbar-text)' : (item.danger ? 'var(--red)' : 'var(--text-main)'),
                        opacity: item.disabled ? 0.5 : 1,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '13px',
                    }}
                    onMouseEnter={(e) => {
                        if (!item.disabled) e.currentTarget.style.backgroundColor = 'var(--selection-bg)';
                    }}
                    onMouseLeave={(e) => {
                        if (!item.disabled) e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                >
                    {item.icon && <span style={{ width: '16px', display: 'flex', justifyContent: 'center' }}>{item.icon}</span>}
                    {item.label}
                </div>
            ))}
        </div>
    );
};
