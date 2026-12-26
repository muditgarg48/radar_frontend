import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setRadarOnline, setRadarOffline } from "./store/features/sessionSlice.js";
import axios from "axios";

import NavBar from "./components/NavBar/NavBar.jsx";
import SectionGlow from "./components/SectionGlow/SectionGlow.jsx";
import HistorySection from "./sections/HistorySection/HistorySection.jsx";
import ResumeSection from "./sections/ResumeSection/ResumeSection.jsx";
import ApplySection from "./sections/ApplySection/ApplySection.jsx";
import IntroductionSection from "./sections/IntroductionSection/IntroductionSection.jsx";
import JDSection from "./sections/JDSection/JDSection.jsx";
import AnalysisSection from "./sections/AnalysisSection/AnalysisSection.jsx";
import AnalyseSection from "./sections/AnalyseSection/AnalyseSection.jsx";
import PathsTrack from "./components/PathsTrack/PathsTrack.jsx";

import './App.css';

function App() {

	const dispatch = useDispatch();
  	const deployment = useSelector((state) => state.session.deployment);

	const checkServerStatus = async () => {
		try {
			const response = await axios.get(deployment+"/hello-server");
			if(response.status === 200) {
				dispatch(setRadarOnline());
			} else {
				dispatch(setRadarOffline("Server side error: "+response));
			}
		} catch (error) {
			dispatch(setRadarOffline("Client side error: "+error));
			console.error("Server ping failed:", error);
		}
	}

  	useEffect(() => {
    	checkServerStatus();
		const intervalId = setInterval(checkServerStatus, 14 * 60 * 1000);
		return () => clearInterval(intervalId);
  	}, [deployment]);

	return (
		<>
			<NavBar/>
			<SectionGlow/>
			<main className="page">
				<IntroductionSection/>
				{/* order and step numbers live in tools/sections.js */}
				<PathsTrack
					inputs={<><ResumeSection/><AnalyseSection/><JDSection/></>}
					analysis={<AnalysisSection/>}
				/>
				<HistorySection/>
				<ApplySection/>
			</main>
		</>
	);
}

export default App;