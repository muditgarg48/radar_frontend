import React from "react";
import { useSelector } from "react-redux";

import "./CompanyDetailsSection.css";
import CompanyValuesSection from "../CompanyValuesSection/CompanyValuesSection.jsx";
import glassdoorIcon from '../../assets/glassdoor.svg';

// The company tab: what the employer values and how to show it, with outside research one click away
// (the name and logo already head the analysis).
export default function CompanyDetailsSection () {

    const { companyName } = useSelector((state) => state.company);

    const glassdoor = "https://www.glassdoor.ie/Reviews/index.htm?filterType=RATING_OVERALL&employerName="
        + encodeURIComponent(companyName) + "&page=1&overall_rating_low=1";

    return (
        <div id="company-section">
            <CompanyValuesSection/>
            <aside id="company-research">
                <span className="fact-label">Research {companyName} elsewhere</span>
                <a className="icon-action" href={glassdoor} target="_blank" rel="noopener noreferrer">
                    <span className="icon-action-icon icon-action-external"><img src={glassdoorIcon} alt=""/></span>
                    <span className="icon-action-label">
                        Glassdoor reviews ↗
                        <small>What employees say</small>
                    </span>
                </a>
                <a className="icon-action" href="https://www.levels.fyi/" target="_blank" rel="noopener noreferrer">
                    {/* levels.fyi's logo is a wordmark, unreadable at this size */}
                    <span className="icon-action-icon icon-action-external" aria-hidden="true">$</span>
                    <span className="icon-action-label">
                        Salaries ↗
                        <small>Pay for this level on levels.fyi</small>
                    </span>
                </a>
            </aside>
        </div>
    );
}
