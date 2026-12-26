// Single source for the page's sections, their step labels and the paths between them.
// Resume (1A) and Job description (1B) are parallel starting points: use either, or both together.
export const heroId = "introduction-section";

export const steps = [
    { id: "resume-section", label: "Resume", number: "1A", note: "Either or both" },
    { id: "jd-section", label: "Job description", number: "1B", note: "Either or both" },
    { id: "history-section", label: "Tracker", number: "02" },
    { id: "apply-section", label: "Apply", number: "03" },
];

// where 1A and/or 1B lead once a job description is processed; shares the paths track with them
export const analysisId = "analysis-section";
export const inputIds = ["resume-section", "jd-section"];

export const sectionIds = [heroId, ...steps.map((step) => step.id), analysisId];

export const stepOf = (id) => steps.find((s) => s.id === id);

const to = (id, hint) => ({ ...stepOf(id), hint });

// where a user can go next from each section; hint says how the sections relate
export const nextPaths = {
    [heroId]:          [to("resume-section", "Start with"), to("jd-section", "Or start with")],
    "resume-section":  [to("jd-section", "Pair it with")],
    "jd-section":      [to("history-section", "Up next")],
    [analysisId]:      [to("history-section", "Saved to")],
    "history-section": [to("apply-section", "Up next")],
    "apply-section":   [],
};
