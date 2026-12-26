import React from "react";
import './FileRow.css';

const icons = {
    upload: (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 16V4m0 0-4.5 4.5M12 4l4.5 4.5"/>
            <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>
        </svg>
    ),
    file: (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/>
            <path d="M14 3v5h5M9 13h6M9 17h4"/>
        </svg>
    ),
};

// A file slot: big icon, title, subtitle. Idle with onClick, the whole row is the button;
// busy or with actions, it is a plain row.
export default function FileRow({ icon, title, subtitle, onClick, disabled, busy, actions }) {

    const body = (
        <>
            <span className="file-row-icon">{icons[icon]}</span>
            <span className="file-row-text">
                <span className="file-row-title" title={title}>{title}</span>
                <span className="file-row-subtitle">{subtitle}</span>
            </span>
        </>
    );

    return actions || busy ? (
        <div className={`file-row ${busy ? "busy" : ""}`} aria-busy={busy}>
            {body}
            {actions && <span className="file-row-actions">{actions}</span>}
        </div>
    ) : (
        <button className="file-row file-row-target" onClick={onClick} disabled={disabled}>
            {body}
        </button>
    );
}
