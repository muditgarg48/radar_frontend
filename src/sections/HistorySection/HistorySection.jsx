import React, { useEffect, useRef, useState } from "react";
import "./HistorySection.css";
import { useSelector, useDispatch } from "react-redux";
import { setApplicationHistory } from "../../store/features/sessionSlice.js";
import { format, formatDistanceToNowStrict } from 'date-fns';
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import InfoChip from "../../components/InfoChip/InfoChip.jsx";
import CompanyLogo from "../../components/CompanyLogo/CompanyLogo.jsx";
import Dropdown from "../../components/Dropdown/Dropdown.jsx";
import FilterChips from "../../components/FilterChips/FilterChips.jsx";
import SectionHeading from "../../components/SectionHeading/SectionHeading.jsx";

// derived from the RaDAR palette; used as text and dot colours on the page background
const statusOptions = [
    { value: 'not_applied', label: 'Not applied', color: '#8A7D83' },
    { value: 'applied', label: 'Applied', color: '#4F6FB0' },
    { value: 'assessment', label: 'Assessment', color: '#B86E00' },
    { value: 'interview', label: 'Interviewing', color: '#2E1F27' },
    { value: 'accepted', label: 'Accepted', color: '#1C7C54' },
    { value: 'declined', label: 'Declined', color: '#5E6B73' },
    { value: 'rejected', label: 'Rejected', color: '#C03221' },
];

const statusOf = (value) => statusOptions.find((opt) => opt.value === value) ?? statusOptions[0];

const PAGE = 10;

const byText = (key) => (a, b) => (a[key] ?? "").localeCompare(b[key] ?? "");
const statusRank = (app) => statusOptions.findIndex((opt) => opt.value === app.status);

const sorts = {
    newest: { label: "Newest first", compare: (a, b) => b.timestamp - a.timestamp },
    oldest: { label: "Oldest first", compare: (a, b) => a.timestamp - b.timestamp },
    status: { label: "Status", compare: (a, b) => statusRank(a) - statusRank(b) || b.timestamp - a.timestamp },
    role: { label: "Role A–Z", compare: byText("title") },
    company: { label: "Company A–Z", compare: byText("company") },
};

const split = (text) => text?.split(";").map((s) => s.trim()).filter(Boolean) ?? [];

// the company's logo, with its initial underneath until (or unless) the logo loads
const CompanyIcon = ({ company }) => (
    <span className="tracker-icon" aria-hidden="true">
        <span>{company?.[0] ?? "?"}</span>
        <CompanyLogo company={company} className="tracker-icon-logo"/>
    </span>
);

// the application's status: a coloured dot and label, picked from the site's own dropdown
const StatusPicker = ({ app, onChange, align = "end" }) => (
    <Dropdown className="tracker-status" ariaLabel={`Status of ${app.title} at ${app.company}`}
        value={statusOf(app.status).value} options={statusOptions} align={align}
        onChange={(value) => onChange(app.id, value)}/>
);

// a keyword row in the same dot-separated style as the analysis
const Words = ({ label, words }) => words?.length > 0 && (
    <p className="tracker-words"><span className="fact-label">{label}</span>{words.filter(Boolean).join(" · ")}</p>
);

const Bullets = ({ label, items }) => items?.length > 0 && (
    <div className="tracker-bullets">
        <span className="fact-label">{label}</span>
        <ul>{items.map((item, index) => <li key={index}>{item}</li>)}</ul>
    </div>
);

// everything RaDAR pulled from one job, in a modal; Esc, the close button or the backdrop dismiss it
function TrackerDialog({ app, onClose, onStatusChange, onDelete }) {
    const ref = useRef(null);
    const specialRequirements = split(app?.special_requirements);
    const hasNotes = specialRequirements.length > 0 || app?.benefits?.length > 0 || app?.notes?.length > 0;
    const timeline = app?.timeline ?? [];
    const [exactTimes, setExactTimes] = useState(false); // relative ("3 hours ago") until a time is clicked

    useEffect(() => {
        const dialog = ref.current;
        if (app && !dialog.open) dialog.showModal();
        if (!app && dialog.open) dialog.close();
    }, [app]);

    return (
        <dialog ref={ref} className="tracker-dialog" aria-labelledby="tracker-dialog-title" onClose={onClose}
            onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}>
            {app && <div className="tracker-dialog-body">
                <header className="tracker-dialog-head">
                    <CompanyIcon company={app.company}/>
                    <div>
                        <h3 id="tracker-dialog-title">{app.title}</h3>
                        <p>{[app.company, app.team_name].filter(Boolean).join(" · ")}</p>
                    </div>
                    <button className="tracker-dialog-close" aria-label="Close" onClick={() => ref.current.close()}>✕</button>
                </header>

                {/* keyed so each application opens on its first tab */}
                <Tabs key={app.id} className="react-tabs tracker-tabs">
                    <TabList>
                        <Tab>Overview</Tab>
                        <Tab>Keywords</Tab>
                        {hasNotes && <Tab>Notes</Tab>}
                        {app.jd && <Tab>Job description</Tab>}
                    </TabList>

                    <TabPanel>
                        <div className="tracker-dialog-status">
                            <div>
                                <span className="fact-label">Current status</span>
                                <StatusPicker app={app} onChange={onStatusChange} align="start"/>
                            </div>
                            {/* oldest at the top, joined by a line down to where it stands now */}
                            <div>
                                <span className="fact-label">How it got here</span>
                                <ol className="tracker-timeline" aria-label="Status history">
                                    {timeline.map((event, index) => (
                                        <li key={index} className={index === timeline.length - 1 ? "latest" : ""} style={{ "--status": statusOf(event.status).color }}>
                                            <span className="tracker-timeline-status">{statusOf(event.status).label}</span>
                                            <button type="button" className="tracker-time" onClick={() => setExactTimes(!exactTimes)}
                                                title={exactTimes ? "Show how long ago" : "Show the exact time"}>
                                                <time dateTime={new Date(event.timestamp).toISOString()}>
                                                    {exactTimes ? format(event.timestamp, 'MMM d, yyyy · h:mm a') : formatDistanceToNowStrict(event.timestamp, { addSuffix: true })}
                                                </time>
                                            </button>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        </div>
                        <div className="tracker-facts">
                            <InfoChip label="Salary" values={split(app.salary_bracket)}/>
                            <InfoChip label="Experience" values={split(app.experience_level)}/>
                            <InfoChip label="Location" values={split(app.location)}/>
                            {app.visa_sponsorship && <InfoChip label="Visa sponsorship" values={["Yes"]}/>}
                            <InfoChip label="Resume used" values={app.resumeName && app.resumeName !== "NONE" ? [app.resumeName] : null}/>
                        </div>
                    </TabPanel>

                    <TabPanel>
                        <Words label="Hard skills" words={app.keywords?.hard_skills}/>
                        <Words label="Soft skills" words={app.keywords?.soft_skills}/>
                        <Words label="Also mention" words={app.keywords?.other_keywords}/>
                    </TabPanel>

                    {/* older entries and some jobs come back with these as null, not [] */}
                    {hasNotes && <TabPanel>
                        <Bullets label="Special requirements" items={specialRequirements}/>
                        <Bullets label="Benefits" items={app.benefits}/>
                        <Bullets label="Notes" items={app.notes}/>
                    </TabPanel>}

                    {app.jd && <TabPanel>
                        <div className="tracker-jd">{app.jd}</div>
                    </TabPanel>}
                </Tabs>

                <footer className="tracker-dialog-foot">
                    <button className="link-button tracker-delete" onClick={() => onDelete(app.id)}>Delete this application</button>
                </footer>
            </div>}
        </dialog>
    );
}

export default function HistorySection() {

    const dispatch = useDispatch();
    const { applicationHistory } = useSelector((state) => state.session);

    const [query, setQuery] = useState("");
    const [statuses, setStatuses] = useState([]); // status chips switched on; none means all
    const [sort, setSort] = useState("newest");
    const [openId, setOpenId] = useState(null);
    const [shown, setShown] = useState(PAGE);

    useEffect(() => {
        let history = localStorage.getItem("RADAR_HISTORY");
        if (history !== null) {
            history = JSON.parse(history);
            for (let i = 0; i < history.length; i++) {
                let application = history[i];
                if (!("timeline" in application)) {
                    application.timeline = [
                        {
                            status: application.status,
                            timestamp: application.timestamp
                        }
                    ]
                }
                history[i] = application;
            }
            dispatch(setApplicationHistory(history));
            localStorage.setItem("RADAR_HISTORY", JSON.stringify(history));
        }
    }, []);

    const save = (history) => {
        dispatch(setApplicationHistory(history));
        localStorage.setItem("RADAR_HISTORY", JSON.stringify(history));
    };

    function clearHistory () {
        if (window.confirm("Clear application history?")) save([]);
    }

    const handleStatusChange = (id, newStatus) => {
        const now = Date.now();
        save(applicationHistory.map(app =>
            app.id === id ? { ...app, status: newStatus, timeline: [...(app.timeline ?? []), { status: newStatus, timestamp: now }], timestamp: now } : app
        ));
    };

    const removeApplication = (id) => {
        if (!window.confirm("Are you sure you want to delete this application?")) return;
        setOpenId(null);
        save(applicationHistory.filter(app => app.id !== id));
    };

    const history = applicationHistory ?? [];
    const counts = statusOptions
        .map((opt) => ({ ...opt, count: history.filter((app) => app.status === opt.value).length }))
        .filter((opt) => opt.count > 0);
    // a status emptied by a change drops out of the filter instead of leaving an empty list
    const active = statuses.filter((s) => counts.some((opt) => opt.value === s));
    const terms = query.trim().toLowerCase();
    const filtered = history
        .filter((app) => active.length === 0 || active.includes(app.status))
        .filter((app) => !terms || [app.title, app.company, app.team_name, app.location, app.resumeName]
            .some((field) => field?.toLowerCase().includes(terms)))
        .sort(sorts[sort].compare);
    const visible = filtered.slice(0, shown);
    const openApp = history.find((app) => app.id === openId) ?? null;

    // any change to what's listed starts again from the first page
    const listBy = (setter) => (eventOrValue) => { setter(eventOrValue?.target?.value ?? eventOrValue); setShown(PAGE); };

    return (
        <section id="history-section" className="section">
            <SectionHeading sectionId="history-section">Track applications</SectionHeading>
            <p className="section-description">
                This section will help you keep track of all the job applications you have processed through RaDAR, helping you maintain a clear understanding of your job search journey.
            </p>

            {history.length === 0 ? (
                <p className="tracker-empty">
                    Nothing tracked yet. Every job description you analyse in 1B lands here, ready for you to update its status.
                </p>
            ) : <>
                <div className="tracker-toolbar">
                    <label className="search-field tracker-search">
                        <span className="visually-hidden">Search applications</span>
                        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>
                        <input type="search" placeholder="Search role, company…" value={query} onChange={listBy(setQuery)}/>
                    </label>
                    <Dropdown className="tracker-pick" label="Sort" align="end" value={sort} onChange={listBy(setSort)}
                        options={Object.entries(sorts).map(([key, { label }]) => ({ value: key, label }))}/>
                </div>
                <FilterChips className="tracker-chips" label="Filter by status" picked={active} onChange={listBy(setStatuses)}
                    options={counts.map((opt) => ({ value: opt.value, label: opt.label, color: opt.color, hint: opt.count }))}/>

                {filtered.length === 0 && <p className="tracker-empty">
                    Nothing matches. <button className="link-button" onClick={() => { setQuery(""); setStatuses([]); }}>Show everything</button>
                </p>}

                <ul className="tracker-list">
                    {visible.map((app) => {
                        const resume = app.resumeName && app.resumeName !== "NONE" ? app.resumeName : null;
                        return (
                            <li key={app.id} className="tracker-item">
                                <button className="tracker-open" aria-haspopup="dialog" onClick={() => setOpenId(app.id)}>
                                    <CompanyIcon company={app.company}/>
                                    <span className="tracker-role">{app.title}</span>
                                    <span className="tracker-meta">
                                        <span>{app.company}</span>
                                        <span>{resume ?? "No resume"}</span>
                                        <span title={format(app.timestamp, 'MMM d, yyyy · h:mm a')}>{formatDistanceToNowStrict(app.timestamp, { addSuffix: true })}</span>
                                    </span>
                                </button>
                                <StatusPicker app={app} onChange={handleStatusChange}/>
                            </li>
                        );
                    })}
                </ul>

                <div className="tracker-footer">
                    {filtered.length > shown
                        ? <button className="link-button" onClick={() => setShown(shown + PAGE)}>Show {Math.min(PAGE, filtered.length - shown)} more</button>
                        : <span className="tracker-count">{filtered.length} {filtered.length === 1 ? "application" : "applications"}</span>}
                    <button className="link-button tracker-clear" onClick={clearHistory}>Clear history</button>
                </div>

                <TrackerDialog app={openApp} onClose={() => setOpenId(null)} onStatusChange={handleStatusChange} onDelete={removeApplication}/>
            </>}
        </section>
    );
}
