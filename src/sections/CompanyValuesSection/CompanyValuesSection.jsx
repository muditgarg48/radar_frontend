import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setFetchingCompanyValues } from "../../store/features/sessionSlice";
import { setValues, setCompanyValuesLink } from "../../store/features/companySlice";

import './CompanyValuesSection.css';
import Loading from "../../components/Loading/Loading";

import cachedRetriever from "../../tools/cachedRetriever";

// What the company says it values, numbered, each with how to show it in an interview.
// Loads when the tab opens; cached per company so reopening it is instant.
export default function CompanyValuesSection() {

    const dispatch = useDispatch();
    const { jobTitle } = useSelector((state) => state.job);
    const { companyName, companyValues, companyValuesLink } = useSelector((state) => state.company);
    const { fetchingCompanyValues } = useSelector((state) => state.session);
    const [failed, setFailed] = useState(false);

    const fetchValues = async () => {
        setFailed(false);
        dispatch(setFetchingCompanyValues(true));
        try {
            const result = await cachedRetriever(
                "RADAR_CACHED_COMPANY_VALUES",
                companyName.toLowerCase(),
                "/get-company-values",
                {
                    method: "POST",
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({"job_title": jobTitle, "company": companyName})
                }
            );
            dispatch(setValues(result.values));
            dispatch(setCompanyValuesLink(result.link));
        } catch (error) {
            console.error(error);
            setFailed(true);
        }
        dispatch(setFetchingCompanyValues(false));
    };

    useEffect(() => {
        if (!companyValues && !fetchingCompanyValues) fetchValues();
    }, [companyName]); // eslint-disable-line react-hooks/exhaustive-deps

    if (fetchingCompanyValues) {
        return <Loading loading message={`Finding what ${companyName} values…`}/>;
    }

    if (failed) {
        return (
            <p id="company-values-failed">
                Couldn't find {companyName}'s values just now. <button className="link-button" onClick={fetchValues}>Try again</button>
            </p>
        );
    }

    return (
        <div id="company-values">
            <div id="company-values-head">
                <h3>What {companyName} looks for</h3>
                {companyValuesLink && <a href={companyValuesLink} target="_blank" rel="noopener noreferrer">Source ↗</a>}
            </div>
            <ol id="company-values-list">
                {(companyValues || []).map((value, i) => (
                    <li key={i} className="company-value-item">
                        <span className="company-value-number" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                        <div>
                            <h4 className="company-value-name">{value.value_name}</h4>
                            <p className="company-value-explanation">{value.value_explanation}</p>
                            <span className="fact-label">Show it in your interview</span>
                            <ul>
                                {value.value_usage_recommendations_in_interview.map((rec, j) => <li key={j}>{rec}</li>)}
                            </ul>
                        </div>
                    </li>
                ))}
            </ol>
        </div>
    );
}
