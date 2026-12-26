import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setLoadingApplyData, setLogoClientId } from "../../store/features/sessionSlice.js";
import "./ApplySection.css";
import Loading from "../../components/Loading/Loading.jsx";
import ErrorLogo from "../../components/ErrorLogo/ErrorLogo.jsx";
import NotFoundLogo from "../../components/NotFoundLogo/NotFoundLogo.jsx";
import { statusInitialising } from "../../store/features/sessionSlice.js";
import serverOnline from "../../tools/serverOnline";
import SectionHeading from "../../components/SectionHeading/SectionHeading.jsx";
import FilterChips from "../../components/FilterChips/FilterChips.jsx";

export default function ApplySection() {

    const dispatch = useDispatch();
    const { serverStatus, deployment, loadingApplyData, logoClientId } = useSelector((state) => state.session);

    const [applyData, setApplyData] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [picked, setPicked] = useState([]); // category chips switched on; none means all
    const logo_link = "https://cdn.brandfetch.io/";

    useEffect(() => {
        const fetchApplyData = async () => {
            const response = await fetch(deployment+"/get-apply-data", {
                method: "GET",
            });

            if (response.ok) {
                const result = await response.json();
                setApplyData(result);
                dispatch(setLoadingApplyData(false));
            }
        };

        const fetchLogoClientId = async () => {
            const response = await fetch(deployment+"/get-logo-client-id", {
                method: "GET",
            });

            if (response.ok) {
                const result = await response.text();
                dispatch(setLogoClientId(result));
            }
        }

        if(!logoClientId) fetchLogoClientId().then(() => fetchApplyData());

    }, []);

    useEffect(() => {
        if (serverStatus === statusInitialising) {
            dispatch(setLoadingApplyData(true));
        } else {
            dispatch(setLoadingApplyData(false));
        }
    }, [serverStatus]);

    function handleSearchChange(event) {
        setSearchQuery(event.target.value);
    }

    // search narrows each category (a category-name match keeps all of it); chips then pick categories
    const query = searchQuery.trim().toLowerCase();
    const matched = (applyData || []).map((category) => ({
        ...category,
        data: category.category.toLowerCase().includes(query) ? category.data : category.data.filter((company) =>
            company.name.toLowerCase().includes(query) ||
            company.portal_link.toLowerCase().includes(query) ||
            company.domain.toLowerCase().includes(query)
        ),
    }));
    const shown = matched.filter((category) => picked.length === 0 || picked.includes(category.category));
    const companies = [...new Map(shown.flatMap((category) => category.data).map((c) => [c.portal_link, c])).values()];

    function SingleCompany(company) {
        company = company.company
        return (
            <a className="apply-button" href={company.portal_link} target="_blank" rel="noopener noreferrer">
                <img className="company-logo" src={`${logo_link}${company.domain}?c=${logoClientId}`} alt="" loading="lazy"/>
                <span className="company-name">{company.name}</span>
                <span className="apply-arrow" aria-hidden="true">↗</span>
            </a>
        );
    }


    return (     
        <section id="apply-section" className="section">
            <SectionHeading sectionId="apply-section">Apply at the source</SectionHeading>
            <p className="section-description">
                In today's hyper-competitive job market, timing is critical. By the time roles appear on mainstream platforms like LinkedIn or Glassdoor, they often receive hundreds of applications within hours. To help you stay ahead, this section provides direct links to company career portals, allowing you to apply before positions are widely advertised.
            </p>
            <div className="section-note">
                <div className="section-subsection-heading">NOTE</div>
                <em>
                    While researching, I explored whether any public APIs could centralize these opportunities. However, their lack explains why universal job boards remain dominant. They fill a gap that technical limitations create. For completeness, I've also included traditional platforms, but direct applications remain the gold standard for early access.
                </em>
            </div>
            <Loading loading={loadingApplyData} message="Loading the Portal List"/>
            {applyData && <>
                <label className="search-field apply-search">
                    <span className="visually-hidden">Search portals</span>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>
                    <input
                        type="search"
                        placeholder="Search company, domain, category…"
                        value={searchQuery}
                        onChange={handleSearchChange}
                        id="search-company"
                    />
                </label>
                <FilterChips
                    className="apply-chips"
                    label="Filter by category"
                    picked={picked}
                    onChange={setPicked}
                    options={matched.filter((c) => c.data.length > 0 || picked.includes(c.category)).map((c) => ({
                        value: c.category,
                        label: c.category.toLowerCase().replace(/\b\w/g, (ch) => ch.toUpperCase()), // the data is upper case
                        hint: c.data.length,
                    }))}
                />
                <div className="company-list">
                    {companies.map((company) => <SingleCompany company={company} key={company.portal_link}/>)}
                </div>
            </>}
            {applyData && companies.length == 0 &&
                <NotFoundLogo
                    notfoundMessage="I'm afraid that organisation's portal data doesn't exist in our database"
                />
            }
            {!applyData && !loadingApplyData && !serverOnline() && 
                <ErrorLogo
                    errorMessage="There's something wrong with the server."
                />
            }
            <p id="apply-good-luck">Good luck!</p>
        </section>
    );
}