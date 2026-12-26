import React, { useLayoutEffect, useRef, useState } from "react";
import './DraftPaper.css';
import SwipeStage from "../SwipeStage/SwipeStage.jsx";

// A generated draft on a sheet of paper the user can edit in place and copy. What to fix before sending
// slides in from the right, the same way the resume's improvements do.
// draftKey changes with each new draft, so edits to the old one never leak into the next.
export default function DraftPaper({ id, draftKey, busy, tips, children }) {

    const paper = useRef(null);
    const [text, setText] = useState("");
    const [copied, setCopied] = useState(false);

    useLayoutEffect(() => {
        if (paper.current) setText(paper.current.innerText);
    }, [draftKey, busy]);

    if (busy) {
        return (
            <div className="draft-paper draft-paper-busy" aria-hidden="true">
                {[34, 100, 96, 88, 100, 72, 0, 100, 92, 60].map((width, i) => (
                    width ? <i key={i} className="skeleton-line" style={{ width: `${width}%` }}/> : <br key={i}/>
                ))}
            </div>
        );
    }

    if (!draftKey) return null;

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(paper.current.innerText);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
        } catch {
            alert("Couldn't copy automatically. Select the text and copy it instead.");
        }
    };

    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const checklist = tips?.length > 0 && {
        label: "Before you send it",
        content: (
            <ul className="draft-tips">
                {tips.map((tip, i) => (
                    <li key={i}><label><input type="checkbox"/> <span>{tip}</span></label></li>
                ))}
            </ul>
        ),
    };

    return (
        <div className="draft">
            <div className="draft-bar">
                <span>{words} words · {text.length.toLocaleString()} characters</span>
                <button className={`icon-action draft-copy ${copied ? "copied" : ""}`} onClick={copy}>
                    <span className="icon-action-icon" aria-hidden="true">
                        {copied
                            ? "✓"
                            : <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                                <rect x="8" y="8" width="12" height="12" rx="3"/>
                                <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>
                            </svg>}
                    </span>
                    <span className="icon-action-label" aria-live="polite">{copied ? "Copied" : "Copy"}</span>
                </button>
            </div>
            <SwipeStage label="Your draft" right={checklist || undefined} backLabel="Back to draft">
                <div
                    key={draftKey}
                    id={id}
                    ref={paper}
                    className="draft-paper"
                    contentEditable
                    suppressContentEditableWarning
                    spellCheck
                    aria-label="Draft, editable"
                    onInput={(e) => setText(e.currentTarget.innerText)}
                >
                    {children}
                </div>
                <p className="draft-hint">Click into the draft to make it yours before copying.</p>
            </SwipeStage>
        </div>
    );
}
