import React from 'react';
import logo from '../../assets/logo.png';

export const AboutPanel: React.FC = () => {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '20px 0' }}>
            <img
                src={logo}
                alt="SysCradle Logo"
                style={{ width: '120px', height: '120px', borderRadius: '24px', marginBottom: '20px', boxShadow: '0 8px 24px rgba(0,0,0,0.3)' }}
            />

            <h2 style={{ margin: '0 0 8px 0', color: 'var(--accent)' }}>SysCradle</h2>
            <div style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '24px' }}>Version 0.2</div>

            <div className="settings-section" style={{ maxWidth: '400px', textAlign: 'center' }}>
                <p style={{ fontSize: '13px', lineHeight: '1.6', color: 'var(--text-main)' }}>
                    SysCradle is a terminal environment designed for the next generation of users.
                    Built to bridge the gap between powerful CLI tools and intuitive design.
                </p>
                <p style={{ fontSize: '13px', lineHeight: '1.6', color: 'var(--text-main)', marginTop: '12px' }}>
                    Currently in early development, focusing on high customizability and retro-modern aesthetics.
                </p>
            </div>

            <div style={{ marginTop: '30px' }}>
                <a
                    href="https://artfacility.xyz/"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                        color: 'var(--accent)',
                        fontSize: '13px',
                        textDecoration: 'none',
                        borderBottom: '1px solid transparent',
                        transition: 'border-color 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.borderBottomColor = 'var(--accent)'}
                    onMouseOut={(e) => e.currentTarget.style.borderBottomColor = 'transparent'}
                >
                    Visit artfacility.xyz
                </a>
            </div>

            <div style={{ marginTop: '40px', fontSize: '11px', color: 'var(--text-muted)' }}>
                &copy; {new Date().getFullYear()} Artfacility. All rights reserved.
            </div>
        </div>
    );
};
