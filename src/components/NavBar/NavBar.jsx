import React from "react";
import { useSelector } from "react-redux";
import { statusOnline, statusOffline } from "../../store/features/sessionSlice.js";
import useActiveSection from "../../tools/useActiveSection.jsx";
import { heroId, steps } from "../../tools/sections.js";
import './NavBar.css';

export default function NavBar() {

    const { serverStatus } = useSelector((state) => state.session);
    const statusClass = serverStatus === statusOnline ? "online" : serverStatus === statusOffline ? "offline" : "initialising";
    const inHero = useActiveSection().active === heroId;

    return (
        <header id="navbar" className={inHero ? "navbar-hidden" : ""} inert={inHero}>
            <div id="navbar-inner">
                <a id="navbar-brand" href={`#${heroId}`}>RaDAR</a>
                <nav id="navbar-links">
                    {steps.map((step) => (
                        <a key={step.id} href={`#${step.id}`}>
                            <span className="navbar-step">{step.number}</span>
                            {step.label}
                        </a>
                    ))}
                </nav>
                <div id="server-status" className={statusClass} role="status" title="RaDAR server status">
                    {serverStatus}
                </div>
            </div>
        </header>
    );
}
