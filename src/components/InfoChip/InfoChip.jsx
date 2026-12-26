import React from "react";
import './InfoChip.css';

export default function InfoChip({ label, values }) {
    if (!values || values.length === 0) return null;
    return (
        <div className="info-chip">
            <div className="fact-label">{label}</div>
            {values.map((value, index) => (
                <div key={index} className="info-chip-value">{value}</div>
            ))}
        </div>
    );
}
