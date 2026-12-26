import React from "react";
import './MatchDial.css';

const gradeColor = (score) =>
    score >= 80 ? "var(--success-color)" :
    score >= 60 ? "var(--soft-warning-color)" :
    score >= 40 ? "var(--hard-warning-color)" :
    score >= 20 ? "var(--error-color)" : "var(--text-color)";

// How well 1A fits 1B, as a dial. Without a resume it is an empty slot that links to 1A;
// with one it offers to score; while scoring it sweeps like the radar.
export default function MatchDial({ hasResume, score, scoring, onScore }) {

    if (!hasResume) {
        return (
            <a className="match-dial empty" href="#resume-section">
                <span className="match-dial-ring"><span>1A</span></span>
                <span className="match-dial-caption">Add a resume to<br/>score your match</span>
            </a>
        );
    }

    if (scoring || !score) {
        return (
            <button className={`match-dial ${scoring ? "scoring" : "ready"}`} onClick={onScore} disabled={scoring}>
                <span className="match-dial-ring"><span>{scoring ? "" : "?"}</span></span>
                <span className="match-dial-caption">{scoring ? "Scoring…" : <>Score my<br/>1A + 1B match</>}</span>
            </button>
        );
    }

    // the backend sends a number or text like "17.50%"
    const value = Math.round(parseFloat(score));
    return (
        <div className="match-dial scored" style={{ "--dial-value": `${value}%`, "--dial-color": gradeColor(value) }}>
            <span className="match-dial-ring"><span>{value}%</span></span>
            <span className="match-dial-caption">1A + 1B match</span>
        </div>
    );
}
