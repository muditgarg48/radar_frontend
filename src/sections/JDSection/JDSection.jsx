import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { setJDDraft } from "../../store/features/jobSlice.js";
import { statusOnline } from "../../store/features/sessionSlice.js";

import './JDSection.css';
import serverOnline from "../../tools/serverOnline.jsx";
import SectionHeading from "../../components/SectionHeading/SectionHeading.jsx";

// 1B: where the job description is pasted. Analysing it (with 1A, if given) happens below both, in AnalyseSection.
export default function JDSection() {

    const dispatch = useDispatch();
    const { serverStatus } = useSelector((state) => state.session);
    const { jdDraft } = useSelector((state) => state.job);

    return (
        <section id="jd-section" className="section">
            <SectionHeading sectionId="jd-section">Job description</SectionHeading>
            <div className="section-description">
                Understanding the job description is very important for any job seeker to ensure that their efforts are in the right direction. Job descriptions often hide critical requirements between the lines.
                This section will help you:
                <ul className="section-use-cases">
                    <li>
                        Filter out all the necessary information you need to know about the role without reading the entire job description.
                    </li>
                    <li>
                        Pinpoint must-have keywords to include in your resume and application for maximum ATS score and success rate.
                    </li>
                </ul>
            </div>
            <div id="jd-input-wrapper">
                <textarea
                    disabled={!serverOnline()}
                    id="jd-input"
                    rows={14}
                    value={jdDraft}
                    onChange={(e) => dispatch(setJDDraft(e.target.value))}
                    placeholder={serverStatus !== statusOnline ? serverStatus : "Paste the job description here…"}
                    wrap="soft"
                />
                <div id="jd-input-footer">
                    <span id="jd-input-count">{jdDraft.length.toLocaleString()} characters</span>
                </div>
            </div>
        </section>
    );
}
