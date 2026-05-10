import { useState, useEffect } from "react";
import TerminalCanvas from "./Terminal";
import { TopBar } from "./components/TopBar";
import { BottomBar } from "./components/BottomBar";
import { SettingsProvider } from "./context/SettingsContext";
import { EventsOn } from "../wailsjs/runtime/runtime";
import { CloseSession } from "../wailsjs/go/main/PTYManager";

export interface TabData {
    id: string;
    title: string;
    customName: boolean;
    isReadOnly?: boolean;
    isSudo?: boolean;
    /** "idle" | "running" — driven by backend process polling */
    state?: string;
}

function App() {
    const [tabs, setTabs] = useState<TabData[]>([{ id: "tab-1", title: "bash", customName: false, state: "idle" }]);
    const [activeTabId, setActiveTabId] = useState<string>("tab-1");
    const [tabCounter, setTabCounter] = useState(2);

    useEffect(() => {
        const unsubscribe = EventsOn("pty-name-update", (data: any) => {
            setTabs(prev => prev.map(t => {
                if (t.id === data.id) {
                    const updates: Partial<TabData> = {};
                    if (!t.customName) updates.title = data.name;
                    if (data.state) updates.state = data.state;
                    return { ...t, ...updates };
                }
                return t;
            }));
        });
        return () => {
            unsubscribe();
        };
    }, []);

    const handleCreateTab = () => {
        const newId = `tab-${tabCounter}`;
        setTabCounter(prev => prev + 1);
        setTabs(prev => [...prev, { id: newId, title: "bash", customName: false, state: "idle" }]);
        setActiveTabId(newId);
    };

    const handleCloseTab = (id: string) => {
        CloseSession(id);
        setTabs(prev => {
            const newTabs = prev.filter(t => t.id !== id);
            if (activeTabId === id && newTabs.length > 0) {
                setActiveTabId(newTabs[newTabs.length - 1].id);
            }
            return newTabs;
        });
    };

    const handleRenameTab = (id: string, newName: string) => {
        setTabs(prev => prev.map(t => 
            t.id === id ? { ...t, title: newName, customName: true } : t
        ));
    };

    const handleToggleReadOnly = (id: string) => {
        setTabs(prev => prev.map(t =>
            t.id === id ? { ...t, isReadOnly: !t.isReadOnly } : t
        ));
    };

    const handleSudoToggle = (id: string, enabled: boolean) => {
        setTabs(prev => prev.map(t =>
            t.id === id ? { ...t, isSudo: enabled } : t
        ));
    };

    const activeTab = tabs.find(t => t.id === activeTabId);

    return (
        <SettingsProvider>
            <div className="main-container" style={{ height: "100vh", display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <TopBar 
                    tabs={tabs} 
                    activeTabId={activeTabId} 
                    onTabSelect={setActiveTabId}
                    onTabClose={handleCloseTab}
                    onTabRename={handleRenameTab}
                    onTabCreate={handleCreateTab}
                    onToggleReadOnly={handleToggleReadOnly}
                />
                <div style={{ flex: 1, position: 'relative' }}>
                    {tabs.map(tab => (
                        <div 
                            key={tab.id} 
                            style={{ 
                                position: 'absolute', 
                                top: 0, left: 0, right: 0, bottom: 0,
                                visibility: tab.id === activeTabId ? 'visible' : 'hidden',
                                zIndex: tab.id === activeTabId ? 1 : -1
                            }}
                        >
                            <TerminalCanvas sessionId={tab.id} isActive={tab.id === activeTabId} isReadOnly={tab.isReadOnly || false} />
                        </div>
                    ))}
                </div>
                <BottomBar
                    sessionId={activeTabId}
                    isReadOnly={activeTab?.isReadOnly || false}
                    isSudo={activeTab?.isSudo || false}
                    onSudoToggle={(enabled) => handleSudoToggle(activeTabId, enabled)}
                />
            </div>
        </SettingsProvider>
    );
}

export default App;