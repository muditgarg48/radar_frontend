import { createSlice } from '@reduxjs/toolkit';
import { tabOf } from '../../tools/sections.js';

export const statusInitialising = "Initialising...";
export const statusOnline = "Online";
export const statusOffline = "Offline";

const initialState = {
  	// deployment: "https://radar-backend-o1yd.onrender.com",
	deployment: "http://localhost:4000",
	serverStatus: statusInitialising,
	applicationHistory: null,
	logoClientId: null,
	loadingSummary: false,
	loadingResumeImprovements: false,
	processingJobDescription: false,
	fetchingCompanyValues: false,
	loadingApplyData: false,
	pathsView: "inputs", // "inputs" (1A + 1B) or "analysis"; see PathsTrack
	tab: tabOf(window.location.hash.slice(1)).id // follows the URL hash; see App
};

const sessionSlice = createSlice({
	name: 'session',
	initialState,
	reducers: {
		setRadarOnline: (state) => {
			state.serverStatus = statusOnline;
			console.log("RaDAR Online!");
		},
		setRadarOffline: (state, action) => {
			state.serverStatus = statusOffline;
			console.log("RaDAR Offline! Error received:");
			console.log(action.payload);
		},
		setApplicationHistory: (state, action) => {
			state.applicationHistory = action.payload;
		},
		setLogoClientId: (state, action) => {
			state.logoClientId = action.payload;
		},
		setLoadingSummary: (state, action) => {
			state.loadingSummary = action.payload;
		},
		setLoadingResumeImprovements: (state, action) => {
			state.loadingResumeImprovements = action.payload;
		},
		setProcessingJobDescription: (state, action) => {
			state.processingJobDescription = action.payload;
		},
		setFetchingCompanyValues: (state, action) => {
			state.fetchingCompanyValues = action.payload;
		},
		setLoadingApplyData: (state, action) => {
			state.loadingApplyData = action.payload;
		},
		setPathsView: (state, action) => {
			state.pathsView = action.payload;
		},
		setTab: (state, action) => {
			state.tab = action.payload;
		},
		invalidateData: () => {
			if(!window.confirm("Are you sure you want to clear RaDAR cookies? Note, this does not include your application history!")) return;
			localStorage.removeItem("RADAR_CACHED_COMPANY_DOMAINS");
			localStorage.removeItem("RADAR_CACHED_COMPANY_VALUES");
			alert("RaDAR data cleared!")
		}
	}
});

export const { 
    setRadarOnline,
    setRadarOffline,
	setApplicationHistory,
	setLogoClientId,
    setLoadingSummary, 
    setLoadingResumeImprovements, 
    setProcessingJobDescription, 
	setFetchingCompanyValues,
    setLoadingApplyData,
	setPathsView,
	setTab,
	invalidateData } = sessionSlice.actions;
export default sessionSlice.reducer;