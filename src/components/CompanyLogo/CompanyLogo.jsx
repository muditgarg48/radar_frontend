import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setLogoClientId } from "../../store/features/sessionSlice.js";
import { setDomain } from "../../store/features/companySlice.js";
import './CompanyLogo.css';
import cachedRetriever from "../../tools/cachedRetriever";

// No `company`: the company being analysed, its domain shared through the store.
// With `company` (e.g. a tracker row): that company's own domain, kept locally so rows don't overwrite the analysis.
export default function CompanyLogo({ company = null, className = "company-logo" }) {

    const dispatch = useDispatch();
    const { deployment, logoClientId } = useSelector((state) => state.session);
    const { companyName, companyDomain } = useSelector((state) => state.company);
    const [ownDomain, setOwnDomain] = useState(null);

    const name = company ?? companyName;
    const domain = company ? ownDomain : companyDomain;

    useEffect(() => {
        const fetchLogoClientId = async () => {
            const response = await fetch(deployment+"/get-logo-client-id", {
                method: "GET",
            }).catch(() => null);

            if (response?.ok) {
                const result = await response.text();
                dispatch(setLogoClientId(result));
            }
        }
        const fetchCompanyDomain = async () => {
            const result = await cachedRetriever(
                "RADAR_CACHED_COMPANY_DOMAINS",
                name.toLowerCase(),
                "/get-company-domain",
                {
                    method: "POST",
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({"company": name})
                }
            ).catch(() => null);
            if (!result?.domain) return;
            if (company) setOwnDomain(result.domain);
            else dispatch(setDomain(result.domain));
        }
        if (!logoClientId) fetchLogoClientId();
        if (name && name !== "UNSPECIFIED" && !domain) fetchCompanyDomain();
    }, [name]);

    if (!name || name === "UNSPECIFIED") return null;

    return (
        logoClientId && domain &&
        <img className={className} src={`https://cdn.brandfetch.io/${domain}?c=${logoClientId}`} alt="" />
    );
}
