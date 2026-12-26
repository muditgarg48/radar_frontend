import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';

import { setResumeAlignmentScore } from "../../store/features/resumeSlice.js";
import { analysisId } from "../../tools/sections.js";
import clean from "../../tools/clean.js";
import { aiFetch } from "../../tools/aiSettings.js";
import './AnalysisSection.css';
import PathFlow from "../../components/PathFlow/PathFlow.jsx";
import CompanyLogo from "../../components/CompanyLogo/CompanyLogo.jsx";
import MatchDial from "../../components/MatchDial/MatchDial.jsx";
import JobDetailsSection from "../JobDetailsSection/JobDetailsSection.jsx";
import CompanyDetailsSection from "../CompanyDetailsSection/CompanyDetailsSection.jsx";
import AdditionalDocSection from "../AdditionalDocSection/AdditionalDocSection.jsx";

// paced to the usual processing time; the last stage waits for the reply
const loadingStages = [
    "Reading the job title",
    "Spotting the company and team",
    "Pulling out the must-have skills",
    "Noting benefits and deal-breakers",
    "Putting the brief together",
];

// The brief's outline, shimmering in place, so the real brief lands where the eye already is.
function AnalysisLoading() {
    const [stage, setStage] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => setStage((s) => Math.min(s + 1, loadingStages.length - 1)), 2200);
        return () => clearInterval(timer);
    }, []);

    return (
        <div id="analysis-loading" role="status">
            <p id="analysis-loading-stage">
                <span className="fact-label">{stage + 1} / {loadingStages.length}</span>
                <span key={stage}>{loadingStages[stage]}…</span>
            </p>
            <div className="skeleton-brief" aria-hidden="true">
                <div className="skeleton-role">
                    <i className="skeleton-line" style={{ width: "22%" }}/>
                    <i className="skeleton-line skeleton-title" style={{ width: "64%" }}/>
                    <i className="skeleton-line" style={{ width: "38%" }}/>
                    <i className="skeleton-line" style={{ width: "52%" }}/>
                </div>
                <div className="skeleton-dial"/>
            </div>
            <div className="skeleton-tabs" aria-hidden="true">
                <i className="skeleton-line"/><i className="skeleton-line"/><i className="skeleton-line"/>
            </div>
            <div className="skeleton-rows" aria-hidden="true">
                {[72, 48, 60, 40].map((width) => (
                    <div key={width}><i className="skeleton-line"/><i className="skeleton-line" style={{ width: `${width}%` }}/></div>
                ))}
            </div>
        </div>
    );
}

// What processing a job description produces, with or without a resume; lives right of 1A + 1B in PathsTrack.
// Reads like a brief: the role and its deal facts up top, the match beside them, the detail in tabs below.
export default function AnalysisSection() {

    const dispatch = useDispatch();
    const { processingJobDescription } = useSelector((state) => state.session);
    const { resumeText, resumeAlignmentScore } = useSelector((state) => state.resume);
    const { jobDescription, jobTitle, teamName, location, salaryBracket, experienceLevel, sponsorship, specialRequirements } = useSelector((state) => state.job);
    const { companyName } = useSelector((state) => state.company);
    const [scoring, setScoring] = useState(false);

    if (!jobDescription) return null;

    const scoreMatch = async () => {
        setScoring(true);
        const formData = new FormData();
        formData.append('resume', resumeText);
        formData.append('jd', jobDescription);
        formData.append('company', companyName);
        formData.append('position', jobTitle);
        const response = await aiFetch("/get-resume-alignment-score", {
            method: "POST",
            body: formData,
        });
        if (response.ok) {
            const result = await response.json();
            dispatch(setResumeAlignmentScore(result.alignment_score));
        } else {
            alert("Failed to score the match. Please try again.");
        }
        setScoring(false);
    };

    const company = companyName && companyName !== "UNSPECIFIED" ? companyName : null;
    const facts = [
        clean(location).join(" / "),
        clean(salaryBracket).join(" / "),
        clean(experienceLevel).join(" / "),
        sponsorship === true && "Visa sponsorship",
        sponsorship === false && "No visa sponsorship",
    ].filter(Boolean);
    const dealBreakers = clean(specialRequirements);

    return (
        <section id={analysisId} className="section">
            <PathFlow/>
            {processingJobDescription
                ? <AnalysisLoading/>
                : <>
                    <header id="analysis-brief">
                        <div id="analysis-role">
                            <span className="fact-label">Analysis · {resumeText ? "1A + 1B" : "1B"}</span>
                            <h2 id="analysis-title">{jobTitle}</h2>
                            {company && <div id="analysis-company">
                                <CompanyLogo/>
                                <span>{company}{teamName && <span id="analysis-team"> · {teamName}</span>}</span>
                            </div>}
                            {facts.length > 0 && <ul id="analysis-facts">
                                {facts.map((fact) => <li key={fact}>{fact}</li>)}
                            </ul>}
                        </div>
                        <MatchDial hasResume={Boolean(resumeText)} score={resumeAlignmentScore} scoring={scoring} onScore={scoreMatch}/>
                    </header>
                    {dealBreakers.length > 0 && <div id="analysis-dealbreakers">
                        <span className="fact-label">Before you apply</span>
                        <ul>{dealBreakers.map((item) => <li key={item}>{item}</li>)}</ul>
                    </div>}
                    <Tabs>
                        <TabList>
                            <Tab>Job details</Tab>
                            <Tab disabled={!company}>Company</Tab>
                            <Tab>Documents</Tab>
                        </TabList>
                        <TabPanel>
                            <JobDetailsSection/>
                        </TabPanel>
                        <TabPanel>
                            <CompanyDetailsSection/>
                        </TabPanel>
                        <TabPanel>
                            <AdditionalDocSection/>
                        </TabPanel>
                    </Tabs>
                </>}
        </section>
    );
}
