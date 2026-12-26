import React, { useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setPathsView } from "../../store/features/sessionSlice.js";
import { inputIds } from "../../tools/sections.js";
import './PathsTrack.css';

// Step 1 (1A + 1B) and its analysis side by side on one rail: analysing them
// slides the inputs off to the left and brings the analysis in from the right.
export default function PathsTrack({ inputs, analysis }) {

    const dispatch = useDispatch();
    const view = useSelector((state) => state.session.pathsView);
    const hasAnalysis = useSelector((state) => Boolean(state.job.jobDescription));
    const trackRef = useRef(null);

    // navbar, glows and inline links to 1A/1B bring the inputs back before the browser jumps to them
    useEffect(() => {
        const onClick = (e) => {
            const link = e.target.closest?.('a[href*="#"]');
            if (link && inputIds.includes(link.hash.slice(1))) dispatch(setPathsView("inputs"));
        };
        document.addEventListener("click", onClick, true);
        return () => document.removeEventListener("click", onClick, true);
    }, [dispatch]);

    // the analysis starts at the top of the track, wherever the analyse action was
    useEffect(() => {
        if (view === "analysis" && trackRef.current.getBoundingClientRect().top < 0) {
            trackRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [view]);

    return (
        <div ref={trackRef} className={`paths-track view-${view} ${hasAnalysis ? "has-analysis" : ""}`}>
            <div className="paths-track-rail">
                <div className="paths-track-panel" inert={view !== "inputs"}>{inputs}</div>
                <div className="paths-track-panel" inert={view !== "analysis"}>{analysis}</div>
            </div>
            {/* the way back to the analysis: a full-height sideways glow on the right edge of the inputs */}
            {hasAnalysis && <div className="paths-track-edge">
                <button className="glow-light" inert={view !== "inputs"} onClick={() => dispatch(setPathsView("analysis"))}>
                    <span>Analysis</span>
                </button>
            </div>}
        </div>
    );
}
