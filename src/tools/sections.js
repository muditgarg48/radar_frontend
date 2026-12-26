// Single source for the page's sections, their step labels and the paths between them.
// Resume (1A) and Job description (1B) are parallel starting points: use either, or both together.
export const heroId = "introduction-section";

export const steps = [
    { id: "resume-section", label: "Resume", number: "1A", note: "Either or both" },
    { id: "jd-section", label: "Job description", number: "1B", note: "Either or both" },
    // tracker and portals are tabs of their own, not numbered steps
    { id: "history-section", label: "Tracker" },
    { id: "apply-section", label: "Job portals" },
];

// where 1A and/or 1B lead once a job description is processed; shares the paths track with them
export const analysisId = "analysis-section";
export const inputIds = ["resume-section", "jd-section"];

export const sectionIds = [heroId, ...steps.map((step) => step.id), analysisId];

// the page is split into tabs; home = where the navbar link lands. The URL hash (a section id) picks the tab.
export const tabs = [
    { id: "analyse", label: "Analyse", home: "resume-section", sections: [heroId, ...inputIds, analysisId] },
    { id: "tracker", label: "Tracker", home: "history-section", sections: ["history-section"] },
    { id: "portals", label: "Job portals", home: "apply-section", sections: ["apply-section"] },
];

export const tabOf = (id) => tabs.find((tab) => tab.sections.includes(id)) ?? tabs[0];

export const stepOf = (id) => steps.find((s) => s.id === id);

const to = (id, hint) => ({ ...stepOf(id), hint });

// where a user can go next from each section; hint says how the sections relate
export const nextPaths = {
    // one glow per tab: 1A and 1B share one, since either starts the analysis
    [heroId]:          [{ ...to("resume-section", "Start with"), number: "", label: "Resume & JD" },
                        to("history-section", "Or check your"), to("apply-section", "Or browse")],
    "resume-section":  [to("jd-section", "Pair it with")],
    "jd-section":      [to("history-section", "Up next")],
    [analysisId]:      [to("history-section", "Saved to")],
    "history-section": [to("apply-section", "Up next")],
    "apply-section":   [],
};
