import React, { useState } from "react";
import "./FilterChips.css";

const PHONE_LIMIT = 5; // keep in step with the nth-child in FilterChips.css

/* Toggle chips: switch any on to show only those; none on means everything.
   options: [{ value, label, hint?, color? }] (hint is a count, color draws a status dot) */
export default function FilterChips({ label, options, picked, onChange, className = "" }) {
    const [expanded, setExpanded] = useState(false);
    const toggle = (value) => onChange(picked.includes(value) ? picked.filter((v) => v !== value) : [...picked, value]);
    const extra = options.length - PHONE_LIMIT;

    return (
        <div className={`filter-chips${expanded ? " expanded" : ""} ${className}`} role="group" aria-label={label}>
            {options.map((opt) => (
                <button
                    key={opt.value}
                    type="button"
                    className="filter-chip"
                    aria-pressed={picked.includes(opt.value)}
                    onClick={() => toggle(opt.value)}
                    style={opt.color ? { "--dot": opt.color } : undefined}
                >
                    {opt.color && <span className="filter-chip-dot" aria-hidden="true"/>}
                    {opt.label}
                    {opt.hint != null && <span className="filter-chip-count">{opt.hint}</span>}
                </button>
            ))}
            {extra > 0 &&
                <button type="button" className="link-button filter-chips-more" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
                    {expanded ? "Show fewer" : `Show ${extra} more`}
                </button>
            }
            {picked.length > 0 &&
                <button type="button" className="link-button filter-chips-clear" onClick={() => onChange([])}>Clear</button>
            }
        </div>
    );
}
