import React from "react";
import { useSelector } from "react-redux";
import useActiveSection from "../../tools/useActiveSection.jsx";
import { nextPaths, tabOf } from "../../tools/sections.js";
import './SectionGlow.css';

// Glows on the bottom edge preview where to go next; targets already on screen are skipped.
export default function SectionGlow() {

    const tab = useSelector((state) => state.session.tab);
    const { active, isVisible } = useActiveSection();
    const targets = (nextPaths[active] ?? []).filter((target) => !isVisible(target.id));

    return (
        <nav className="glow-edge" aria-label="Next section">
            {targets.map((target) => (
                <a key={active + target.id} className="glow glow-light" href={`#${target.id}`}>
                    <span className="glow-hint">{target.hint}</span>
                    <span className="glow-label">
                        {target.number && <span className="glow-number">{target.number} </span>}{target.label} {tabOf(target.id).id === tab ? "↓" : "→"}
                    </span>
                </a>
            ))}
        </nav>
    );
}
