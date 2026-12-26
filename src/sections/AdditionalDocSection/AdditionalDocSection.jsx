import React from "react";
import { useSelector } from "react-redux";
import './AdditionalDocSection.css';
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';

import AdditionalMessageSection from "../AdditionalMessageSection/AdditionalMessageSection.jsx";
import CoverLetterSection from "../CoverLetterSection/CoverLetterSection.jsx";

export default function AdditionalDocSection() {

    const { resumeText } = useSelector((state) => state.resume);

    // drafts are written from the resume, so without 1A there is nothing to generate yet
    if (!resumeText) {
        return (
            <div id="additional-docs-section">
                <p className="doc-needs-resume">
                    Cover letters and messages are drafted from your resume.{" "}
                    <a href="#resume-section">Add 1A Resume</a> and they will be ready to generate here.
                </p>
            </div>
        );
    }

    return (
        <div id="additional-docs-section">
            <p id="additional-docs-warning" className="section-note">
                <strong>Drafts, not final copies.</strong> Recruiters can spot AI-written text, so never send these as they are.
                Start from them, follow the tips under each draft, and make them your own.
            </p>
            <Tabs>
                <TabList>
                    <Tab>Cover letter</Tab>
                    <Tab>Additional message</Tab>
                </TabList>
                <TabPanel>
                    <CoverLetterSection/>
                </TabPanel>
                <TabPanel>
                    <AdditionalMessageSection/>
                </TabPanel>
            </Tabs>
        </div>
    );
}