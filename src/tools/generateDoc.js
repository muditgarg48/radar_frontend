import store from "../store/store.js";
import { aiFetch } from "./aiSettings.js";

// Asks the backend for a draft (cover letter or message) written from the resume, the posting and the user's note.
// Resolves with the backend's JSON; rejects with a message fit to show the user.
export default async function generateDoc(endpoint, context) {
    const { resume, job, company } = store.getState();

    const formData = new FormData();
    formData.append('resume', resume.resumeText);
    formData.append('jd', job.jobDescription);
    formData.append('position', job.jobTitle);
    formData.append('company', company.companyName);
    formData.append('context', context.trim());

    let response;
    try {
        response = await aiFetch(endpoint, { method: "POST", body: formData });
    } catch {
        throw new Error("Couldn't reach RaDAR. Check your connection and try again.");
    }
    if (!response.ok) {
        const { error } = await response.json().catch(() => ({}));
        console.error(error);
        // `error` is set when the user's own AI failed (bad key, model gone): worth showing as is
        throw new Error(error ?? "The draft didn't come out right this time. Try again.");
    }
    return response.json();
}
