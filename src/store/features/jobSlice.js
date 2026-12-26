import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    jdDraft: "",           // what is typed in 1B; becomes jobDescription when the analysis runs
    jobDescription: null,
    jobTitle: null,
    jdKeywords: null,
    experienceLevel: null,
    salaryBracket: null,
    teamName: null,
    sponsorship: null,                             
    location: null,
    specialRequirements: null,
    benefits: null,
    jdKeyNotes: null,
};

const jobSlice = createSlice({
    name: 'job',
    initialState,
    reducers: {
        setJDDraft: (state, action) => {
            state.jdDraft = action.payload;
        },
        setJobDescription: (state, action) => {
            state.jobDescription = action.payload;
        },
        setJobDetails: (state, action) => {
            const data = action.payload;
            try {
                state.jobTitle = data.title;
                state.jdKeywords = data.keywords;
                state.jdKeywords["hard_skills"] = data.keywords.hard_skills.split(";");
                state.jdKeywords["soft_skills"] = data.keywords.soft_skills.split(";");
                state.jdKeywords["other_keywords"] = data.keywords.other_keywords.split(";");
                state.jdKeyNotes = data.notes;
                if ("special_requirements" in data) state.specialRequirements = data.special_requirements?.split(";");
                if ("salary_bracket" in data) state.salaryBracket = data.salary_bracket?.split(";");
                if ("experience_level" in data) state.experienceLevel = data.experience_level?.split(";");
                if ("team_name" in data) state.teamName = data.team_name;
                if ("visa_sponsorship" in data) state.sponsorship = data.visa_sponsorship;
                if ("location" in data) state.location = data.location?.split(";");
                if ("benefits" in data) state.benefits = data.benefits;
            } catch (error) {
                console.error("Error encountered when interpreting the processed job data: " + error);
                console.log(data);
            }
        },
        // clears the processed job; what the user typed stays
        resetJobData: (state) => ({ ...initialState, jdDraft: state.jdDraft })
    }
});

export const {
    setJDDraft,
    setJobDescription,
    setJobDetails,
    resetJobData } = jobSlice.actions;
export default jobSlice.reducer;