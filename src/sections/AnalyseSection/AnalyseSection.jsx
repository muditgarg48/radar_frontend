import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { setJobDescription, setJobDetails, resetJobData } from "../../store/features/jobSlice.js";
import { resetCompanyData, setCompanyName } from "../../store/features/companySlice.js";
import { setApplicationHistory, setProcessingJobDescription, setPathsView } from "../../store/features/sessionSlice.js";
import { setResumeAlignmentScore } from "../../store/features/resumeSlice.js";
import { resetAllAdditionalDocs } from "../../store/features/additionalDocsSlice.js";

import './AnalyseSection.css';
import serverOnline from "../../tools/serverOnline.jsx";
import { aiFetch } from "../../tools/aiSettings.js";

// The trigger of step 1: what 1A and 1B hold, wired into the one action that analyses them together.
// 1B is needed; 1A is optional and adds the match score.
export default function AnalyseSection() {

    const dispatch = useDispatch();
    const { applicationHistory, processingJobDescription, serverStatus } = useSelector((state) => state.session);
    const { resumeName, resumeText } = useSelector((state) => state.resume);
    const { jdDraft, jobDescription } = useSelector((state) => state.job);

    const jd = jdDraft.trim();
    const online = serverOnline();
    const ready = Boolean(jd) && online && !processingJobDescription;

    const addToApplicationHistory = (data) => {
        const history = JSON.parse(localStorage.getItem("RADAR_HISTORY")) ?? [];
        const now = Date.now();
        history.push({
            id: history.length,
            timeline: [{ status: 'not_applied', timestamp: now }],
            timestamp: now,
            resumeName: resumeName ? resumeName : "NONE",
            jd,
            status: 'not_applied',
            ...data
        });
        localStorage.setItem("RADAR_HISTORY", JSON.stringify(history));
        dispatch(setApplicationHistory(history));
    };

    const analyse = async () => {
        if (!ready) return;

        dispatch(setProcessingJobDescription(true));
        dispatch(setPathsView("analysis"));
        dispatch(resetJobData());
        dispatch(resetCompanyData());
        dispatch(resetAllAdditionalDocs());
        dispatch(setJobDescription(jd));

        const response = await aiFetch("/process-job-description", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ "jd": jd }),
        }).catch(() => null);

        if (!response?.ok) {
            const { error } = await response?.json().catch(() => ({})) ?? {};
            alert(error ?? "Failed to process the job description. Please try again.");
            dispatch(resetJobData());
            dispatch(setProcessingJobDescription(false));
            dispatch(setPathsView("inputs"));
            return;
        }

        const result = await response.json();
        dispatch(setCompanyName(result.company));
        dispatch(setJobDetails(result));
        addToApplicationHistory(result);
        if ((applicationHistory?.length ?? 0) < 3)
            alert("Make sure to set the correct status in the Application history table.");

        if (resumeText) {
            const formData = new FormData();
            formData.append('resume', resumeText);
            formData.append('jd', jd);
            formData.append('company', result.company);
            formData.append('position', result.title);
            const scored = await aiFetch("/get-resume-alignment-score", { method: "POST", body: formData }).catch(() => null);
            if (scored?.ok) dispatch(setResumeAlignmentScore((await scored.json()).alignment_score));
        }

        dispatch(setProcessingJobDescription(false));
    };

    // once this exact 1B is analysed the trigger stays, and leads back to that analysis instead of redoing it
    const analysed = Boolean(jd) && jd === jobDescription && !processingJobDescription;

    const wire = (input) => !input ? "unused" : processingJobDescription ? "flowing" : "";

    const reason = !online ? `RaDAR is ${serverStatus.toLowerCase()}`
        : !jd ? "Paste a job in 1B first"
        : analysed ? "Edit 1B to redo it"
        : resumeText ? "Scores 1A against 1B"
        : "1A adds a match score";

    const label = processingJobDescription ? "Analysing…"
        : analysed ? "See the analysis"
        : resumeText ? "Analyse 1A + 1B" : "Analyse 1B";

    // a wire for each input, drawn from where it sits on the page
    const wireSvg = (input, d, side) => (
        <svg className={`analyse-wire analyse-wire-${side}`} viewBox="0 0 10 100" preserveAspectRatio="none" aria-hidden="true">
            <path d={d} className={`flow-line ${wire(input)}`}/>
        </svg>
    );

    // sits between 1A (above) and 1B (below): one wire drops in from 1A, one rises from 1B,
    // and the two parallel inputs meet at the action
    return (
        <div id="analyse-section" className="section">
            <div id="analyse-flow">
                <a href="#resume-section" className={`analyse-input analyse-input-top ${resumeText ? "" : "missing"}`}>
                    <span><b>1A</b> Resume ↑</span>
                    <small>{resumeText ? `✓ ${resumeName}` : "optional"}</small>
                </a>
                {wireSvg(resumeText, "M5 0 L5 100", "top")}
                <a href="#jd-section" className={`analyse-input analyse-input-bottom ${jd ? "" : "missing"}`}>
                    <span><b>1B</b> Job description ↓</span>
                    <small>{jd ? `✓ ${jd.length.toLocaleString()} characters` : "needed"}</small>
                </a>
                {wireSvg(jd, "M5 100 L5 0", "bottom")}
                <button id="analyse-button" className="icon-action" disabled={!(ready || analysed)}
                    onClick={analysed ? () => dispatch(setPathsView("analysis")) : analyse}>
                    <span className="icon-action-icon" aria-hidden="true">→</span>
                    <span className="icon-action-label">
                        {label}
                        <small>{reason}</small>
                    </span>
                </button>
            </div>
        </div>
    );
}
