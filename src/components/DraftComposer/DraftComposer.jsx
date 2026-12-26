import React from "react";
import './DraftComposer.css';

// The note to RaDAR before it writes a draft, and the action that writes it: a line to write on, no box.
export default function DraftComposer({ id, label, placeholder, value, onChange, onSubmit, busy, hasDraft, action, error }) {
    return (
        <div className="draft-composer">
            <label className="draft-composer-label" htmlFor={id}>{label}</label>
            <textarea
                id={id}
                rows={2}
                value={value}
                placeholder={placeholder}
                disabled={busy}
                onChange={(e) => onChange(e.target.value)}
            />
            <div className="draft-composer-footer">
                <span>Optional. Leave it empty for a general draft.</span>
                <button className={`icon-action ${busy ? "busy" : ""}`} onClick={onSubmit} disabled={busy}>
                    <span className="icon-action-icon" aria-hidden="true">{hasDraft ? "↻" : "✎"}</span>
                    <span className="icon-action-label">{busy ? "Writing…" : hasDraft ? "Write it again" : action}</span>
                </button>
            </div>
            {error && <p className="draft-composer-error" role="alert">{error}</p>}
        </div>
    );
}
