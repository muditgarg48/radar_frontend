import React from "react";
import { useSelector } from "react-redux";
import './PathFlow.css';

// The analysis' source column: 1A and 1B as sideways glows (links back to them, see PathsTrack),
// wired together into the content on the right. Wires flow while processing;
// an input that was not given is a faint, idle wire.
export default function PathFlow() {

    const { processingJobDescription } = useSelector((state) => state.session);
    const { resumeText } = useSelector((state) => state.resume);

    const state = processingJobDescription ? "flowing" : "done";
    const resumeWire = resumeText ? state : "unused";

    return (
        <nav className={`path-flow ${state}`} aria-label="Inputs of this analysis">
            <a className={`glow-light flow-glow flow-glow-a ${resumeText ? "" : "unused"}`} href="#resume-section">
                <span><b>1A</b> Resume{resumeText ? "" : " · add one"}</span>
            </a>
            <a className="glow-light flow-glow flow-glow-b" href="#jd-section">
                <span><b>1B</b> Job description</span>
            </a>

            {/* wide: x in px across this column and the gap after it, y in % of the height */}
            <svg className="flow-wire flow-wire-h" viewBox="0 0 240 100" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 25 C90 25, 70 50, 130 50" className={`flow-line ${resumeWire}`}/>
                <path d="M0 75 C90 75, 70 50, 130 50" className={`flow-line ${state}`}/>
                <path d="M130 50 L214 50" className={`flow-line ${state}`}/>
            </svg>
            {/* narrow: the same wiring, top to bottom */}
            <svg className="flow-wire flow-wire-v" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <path d="M25 0 C25 60, 50 40, 50 100" className={`flow-line ${resumeWire}`}/>
                <path d="M75 0 C75 60, 50 40, 50 100" className={`flow-line ${state}`}/>
            </svg>

            <span className={`flow-out ${state}`} aria-hidden="true"/>
        </nav>
    );
}
