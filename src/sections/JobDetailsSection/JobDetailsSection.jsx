import React, { useState } from "react";
import { useSelector } from "react-redux";

import "./JobDetailsSection.css";
import clean from "../../tools/clean.js";

// The job details tab of the analysis, as labelled rows of plain, dot-separated lines. With a resume,
// words it already contains are ticked and counted. The three keyword rows fold away from their label.
export default function JobDetailsSection () {

    const { jdKeywords, jdKeyNotes, benefits } = useSelector((state) => state.job);
    const { resumeText } = useSelector((state) => state.resume);
    const [folded, setFolded] = useState([]);

    const inResume = (word) => Boolean(resumeText) && resumeText.toLowerCase().includes(word.toLowerCase());

    // the model repeats things across lists (benefits as notes and as keywords); each shows once, in its own row
    const notIn = (list) => (item) => !list.some((other) => other.toLowerCase() === item.toLowerCase());
    const perks = clean(benefits);
    const notes = clean(jdKeyNotes).filter(notIn(perks));
    const hardSkills = clean(jdKeywords?.hard_skills);
    const softSkills = clean(jdKeywords?.soft_skills);
    const otherKeywords = clean(jdKeywords?.other_keywords).filter(notIn([...perks, ...notes]));

    const keywords = [...hardSkills, ...softSkills, ...otherKeywords];
    const covered = keywords.filter(inResume).length;

    const Line = ({ words, marked = true }) => (
        <ul className="jd-line">
            {words.map((word) => <li key={word} className={marked && inResume(word) ? "present" : ""}>{word}</li>)}
        </ul>
    );

    // [label, items, ticked against the resume and foldable]
    const rows = [
        ["Must-have skills", hardSkills, true],
        ["Soft skills", softSkills, true],
        ["Also mention", otherKeywords, true],
        ["Benefits", perks, false],
        ["Worth noting", notes, false],
    ].filter(([, items]) => items.length > 0);

    const toggle = (label) => setFolded(folded.includes(label) ? folded.filter((l) => l !== label) : [...folded, label]);

    return (
        <div id="job-details">
            {resumeText && keywords.length > 0 && <div id="jd-coverage">
                <span>Your resume already has <b className={covered ? "" : "none"}>{covered}</b> of the {keywords.length} keywords</span>
                <span id="jd-coverage-bar"><span style={{ width: `${(covered / keywords.length) * 100}%` }}/></span>
            </div>}
            <dl id="jd-rows">
                {rows.map(([label, items, keyword]) => {
                    const open = !folded.includes(label);
                    const id = `jd-row-${label.replace(/\W+/g, "-").toLowerCase()}`;
                    return (
                        <React.Fragment key={label}>
                            <dt className="fact-label">
                                {keyword
                                    ? <button className="jd-fold" aria-expanded={open} aria-controls={id} onClick={() => toggle(label)}>
                                        {label}
                                        <span className="jd-fold-count">
                                            {resumeText ? `${items.filter(inResume).length}/${items.length}` : items.length}
                                        </span>
                                        <span className="jd-fold-chevron" aria-hidden="true"/>
                                    </button>
                                    : label}
                            </dt>
                            <dd id={id}>{open && <Line words={items} marked={keyword}/>}</dd>
                        </React.Fragment>
                    );
                })}
            </dl>
            {!resumeText && <p id="jd-hint">
                Pair with <a href="#resume-section">1A Resume</a> to see which of these your resume already has.
            </p>}
        </div>
    );
}
