import React from "react";

// Header of a tab's own page (tracker, portals): eyebrow, big title, description and the hero's radar; styled in App.css.
export default function PageHeader({ eyebrow, title, children }) {
    return (
        <header className="page-header">
            <div className="page-eyebrow">{eyebrow}</div>
            <h2 className="page-title">{title}</h2>
            <p className="section-description">{children}</p>
            <div className="radar" aria-hidden="true">
                <span className="radar-blip" style={{top: "30%", left: "64%"}}/>
                <span className="radar-blip" style={{top: "68%", left: "34%", animationDelay: "2.2s"}}/>
            </div>
        </header>
    );
}
