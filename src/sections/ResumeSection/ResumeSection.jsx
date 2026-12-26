import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { setResumeName, setResumeText, setResumeUrl, setResumeSummary, setResumeImprovements, resetResumeData } from "../../store/features/resumeSlice.js";
import { setLoadingSummary, setLoadingResumeImprovements } from "../../store/features/sessionSlice.js";
import "./ResumeSection.css";
import serverOnline from '../../tools/serverOnline';
import { aiFetch } from '../../tools/aiSettings.js';
import Loading from '../../components/Loading/Loading.jsx';
import FileRow from '../../components/FileRow/FileRow.jsx';
import SectionHeading from '../../components/SectionHeading/SectionHeading.jsx';

import PdfPreview from '../../components/PdfPreview/PdfPreview.jsx';
import SwipeStage from '../../components/SwipeStage/SwipeStage.jsx';

export default function ResumeSection() {

    const dispatch = useDispatch();
    const { deployment } = useSelector((state) => state.session);
    const { resumeText, resumeUrl, resumeSummary, resumeImprovements } = useSelector((state) => state.resume);
    const { jobTitle, jdKeywords } = useSelector((state) => state.job);

    const { loadingSummary, loadingResumeImprovements } = useSelector((state) => state.session);

    const handleResumeUpload = async (file) => {
        const fileUrl = URL.createObjectURL(file);
        dispatch(setResumeUrl(fileUrl));
        dispatch(setResumeName(file.name));
        const formData = new FormData();
        formData.append('resume', file);
        const response = await fetch(deployment+"/get-resume-text", {
            method: "POST",
            body: formData,
        });
        if (response.ok) {
            const result = await response.text();
            dispatch(setResumeText(result));
        } else {
            alert("Failed to parse resume text.");
            dispatch(resetResumeData());
        }
    };

    const summarizeResume = async () => {
        dispatch(setLoadingSummary(true));
        const formData = new FormData();
        formData.append('resume', resumeText);
        const response = await aiFetch("/summarize-resume", {
            method: "POST",
            body: formData,
        });

        if (response.ok) {
            const result = await response.json();
            dispatch(setResumeSummary(result.summary));
        }
        dispatch(setLoadingSummary(false));
    };

    const improveResume = async () => {
        dispatch(setLoadingResumeImprovements(true));
        const formData = new FormData();
        formData.append('resume', resumeText);
        const response = await aiFetch("/improve-resume", {
            method: "POST",
            body: formData,
        });

        if (response.ok) {
            const result = await response.json();
            dispatch(setResumeImprovements(result.improvements));
        }
        dispatch(setLoadingResumeImprovements(false));
    };

    const uploadResume = () => {
        dispatch(resetResumeData());
        const fileInput = document.createElement("input");
        fileInput.type = "file";
        fileInput.accept = "application/pdf";
        fileInput.onchange = (e) => handleResumeUpload(e.target.files[0]);
        fileInput.click();
    }

    const updateResume = () => {
        if (window.confirm("Are you sure you want to update the resume? This will clear the current resume.")) {
            uploadResume();
        }
    };
    
    const privacyNote = "The contents of the resume are never stored for 100% data privacy.";

    // empty: the upload slot; reading: the same slot, busy; ready: gone, the tabs take over
    const ResumeUploadSection = () => {
        if (resumeUrl && resumeText) return null;
        if (resumeUrl) {
            return <FileRow icon="file" title="Reading your resume…" subtitle={privacyNote} busy/>;
        }
        return (
            <FileRow
                icon="upload"
                title="No file yet · PDF only, parsed for this session and never stored"
                subtitle={serverOnline() ? `Click to upload your resume. ${privacyNote}` : "Waiting for the RaDAR server to come online…"}
                onClick={uploadResume}
                disabled={!serverOnline()}
            />
        );
    }

    function checkJDForKeyword (word) {
        if (!jdKeywords) {return false;}
        for (let i = 0; i < jdKeywords["hard_skills"].length; i++) {
            // console.log(jdKeywords["hard_skills"][i]);
            if (jdKeywords["hard_skills"][i].toLowerCase().includes(word.toLowerCase())) {
                return true;
            }
        }
        for (let i = 0; i < jdKeywords["soft_skills"].length; i++) {
            if (jdKeywords["soft_skills"][i].toLowerCase().includes(word.toLowerCase())) {
                return true;
            }
        }
        for (let i = 0; i < jdKeywords["other_keywords"].length; i++) {
            if (jdKeywords["other_keywords"][i].toLowerCase().includes(word.toLowerCase())) {
                return true;
            }
        }
        return false;
    }

    function checkJDTitle (idealRole) {
        if (!jobTitle) {return false;}
        return jobTitle.toLowerCase().includes(idealRole.toLowerCase());
    }

    const ResumeSummary = () => {
        if (resumeSummary) {
            const quantificationScore = (resumeSummary.number_of_quantified_bullet_points / (resumeSummary.number_of_quantified_bullet_points + resumeSummary.number_of_generic_bullet_points)) * 100;
            return (
                <div id="resume-summary">
                    <p>{resumeSummary.summary}</p>
                    <div id="resume-summary-subsection">
                        <div className="resume-summary-item">
                            <div className="resume-summary-item-title">Ideal Experience Level</div>
                            <div>{resumeSummary.experience_level}</div>
                        </div>
                        <div className="resume-summary-item">
                            <div className="resume-summary-item-title">Tone</div>
                            <div>{resumeSummary.resume_tone}</div>
                        </div>
                        <div className="resume-summary-item">
                            <div className="resume-summary-item-title">Quantification Score</div>
                            <div>{quantificationScore.toFixed(2)}%</div>
                        </div>
                        <div className="resume-summary-item">
                            <div className="resume-summary-item-title">Top Skills</div>
                            <ul id="resume-top-skills">
                                {resumeSummary.top_skills.split(";").map((top_skill, index) => (
                                    <li className={checkJDForKeyword(top_skill) ? "resume-top-skill keyword-present" : "resume-top-skill"} key={index}>{top_skill}</li>
                                ))}
                            </ul>
                        </div>
                        <div className="resume-summary-item">
                            <div className="resume-summary-item-title">Ideal Roles</div>
                            <ul id="resume-ideal-roles">
                                {resumeSummary.ideal_roles.split(";").map((ideal_role, index) => (
                                    <li className={checkJDTitle(ideal_role) ? "resume-ideal-role keyword-present" : "resume-ideal-role"} key={index}>{ideal_role}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            );
        } else if (loadingSummary) {
            return (
                <Loading loading={loadingSummary} message="Reading between the lines of your resume…"/>
            );
        } else {
            return (
                <div className="resume-action">
                    <p>Get a one-paragraph read of your resume: experience level, tone, how quantified your bullet points are, and the roles it fits.</p>
                    <button onClick={summarizeResume}>Summarize resume</button>
                </div>
            );
        }
    }

    const ResumeImprovements = () => {
        if (resumeImprovements) {
            return (
                <div id="resume-improvements">
                    <div id="resume-additions">
                        <div className="resume-improvement-heading">Additions</div>
                        <ul>
                            {resumeImprovements.additions.split(";").map((addition, index) => (
                                <li className="resume-improvement" key={index}>{addition}</li>
                            ))}
                        </ul>
                    </div>
                    <div id="resume-modifications">
                        <div className="resume-improvement-heading">Modifications</div>
                        <ul>
                            {resumeImprovements.modifications.split(";").map((modification, index) => (
                                <li className="resume-improvement" key={index}>{modification}</li>
                            ))}
                        </ul>
                    </div>
                    <div id="resume-removals">
                        <div className="resume-improvement-heading">Removals</div>
                        <ul>
                            {resumeImprovements.removals.split(";").map((removal, index) => (
                                <li className="resume-improvement" key={index}>{removal}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            );
        } else if (loadingResumeImprovements) {
            return (
                <Loading loading={loadingResumeImprovements} message="Finding what to add, modify and remove…"/>
            );
        } else {
            return (
                <div className="resume-action">
                    <p>Get concrete suggestions on what to add, modify and remove.</p>
                    <button onClick={improveResume}>Suggest improvements</button>
                </div>
            );
        }
    }

    return (
        <section id="resume-section" className="section">
            <SectionHeading sectionId="resume-section">Resume</SectionHeading>
            <div className="section-description">
                Your resume is your first impression in a competitive job market.
                This section helps you: 
                <ul className="section-use-cases">
                    <li>
                        Extracting key insights about the candidate from the document.
                    </li>
                    <li>
                        Identifying key shortcomings of the resume and providing suggestions for improvement.
                    </li>
                </ul>
            </div>
            <ResumeUploadSection />
            {resumeUrl && resumeText && <div id="resume-operations-section">
                <SwipeStage
                    label="Your resume"
                    left={{ label: "Summary", content: <ResumeSummary/> }}
                    right={{ label: "Improvements", content: <ResumeImprovements/> }}
                >
                    <button id="resume-replace" className="link-button" disabled={!serverOnline()} onClick={updateResume}>
                        Upload a different resume
                    </button>
                    <PdfPreview file={resumeUrl}/>
                </SwipeStage>
            </div>}
        </section>
    );
}