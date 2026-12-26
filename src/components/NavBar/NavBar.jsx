import React, { useState } from "react";
import { useSelector } from "react-redux";
import { statusOnline, statusOffline } from "../../store/features/sessionSlice.js";
import useActiveSection from "../../tools/useActiveSection.jsx";
import { heroId, tabs } from "../../tools/sections.js";
import SettingsPanel from "../SettingsPanel/SettingsPanel.jsx";
import './NavBar.css';

export default function NavBar() {

    const { serverStatus, tab } = useSelector((state) => state.session);
    const statusClass = serverStatus === statusOnline ? "online" : serverStatus === statusOffline ? "offline" : "initialising";
    const inHero = useActiveSection().active === heroId;
    const [settingsOpen, setSettingsOpen] = useState(false);

    return (
        <>
            <header id="navbar" className={inHero ? "navbar-hidden" : ""} inert={inHero}>
                <div id="navbar-inner">
                    <a id="navbar-brand" href={`#${heroId}`}>RaDAR</a>
                    <nav id="navbar-links">
                        {tabs.map((t) => (
                            <a key={t.id} href={`#${t.home}`} aria-current={t.id === tab ? "page" : undefined}>
                                {t.label}
                            </a>
                        ))}
                    </nav>
                    <div id="server-status" className={statusClass} role="status" title="RaDAR server status">
                        {serverStatus}
                    </div>
                    <button id="navbar-settings" type="button" aria-label="AI settings" title="AI settings"
                        aria-haspopup="dialog" onClick={() => setSettingsOpen(true)}>
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
                            strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="3"/>
                            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
                        </svg>
                    </button>
                </div>
            </header>
            {/* outside the header: an inert header would make the panel inert too */}
            <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)}/>
        </>
    );
}
