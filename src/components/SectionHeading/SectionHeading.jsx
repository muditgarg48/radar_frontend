import React from "react";
import { stepOf } from "../../tools/sections.js";

// Section title with its step number (and optional note) from tools/sections.js; styled in App.css.
export default function SectionHeading({ sectionId, children }) {
    const step = stepOf(sectionId);
    return (
        <h2 className="section-heading" data-step={step.number} data-note={step.note}>
            {children}
        </h2>
    );
}
