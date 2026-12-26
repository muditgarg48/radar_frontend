import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setRadarOnline, setRadarOffline, setTab } from "./store/features/sessionSlice.js";
import { tabOf } from "./tools/sections.js";
import axios from "axios";

import NavBar from "./components/NavBar/NavBar.jsx";
import SectionGlow from "./components/SectionGlow/SectionGlow.jsx";
import SplashScreen from "./components/SplashScreen/SplashScreen.jsx";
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
	const [splashComplete, setSplashComplete] = useState(false);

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
		if (splashComplete) {
			checkServerStatus();
			const intervalId = setInterval(checkServerStatus, 14 * 60 * 1000);
			return () => clearInterval(intervalId);
		}
  	}, [deployment, splashComplete]);

	const tab = useSelector((state) => state.session.tab);

	// any #section link, from the navbar or inline, switches to the tab holding that section
	useEffect(() => {
		const onHashChange = () => dispatch(setTab(tabOf(window.location.hash.slice(1)).id));
		window.addEventListener("hashchange", onHashChange);
		return () => window.removeEventListener("hashchange", onHashChange);
	}, [dispatch]);

	// the browser cannot jump to a section that was hidden when the hash changed, so jump once its tab shows
	useEffect(() => {
		const target = document.getElementById(window.location.hash.slice(1));
		if (target) target.scrollIntoView({ behavior: "instant" });
		else window.scrollTo({ top: 0, behavior: "instant" });
	}, [tab]);

	const [splashRemoved, setSplashRemoved] = useState(false);

	const handleSplashComplete = () => {
		setSplashComplete(true);
		setTimeout(() => {
			setSplashRemoved(true);
		}, 500);
	}

	return (
		<>
			<NavBar/>
			<SectionGlow/>
			<main className="page">
				{/* tabs, order and step numbers live in tools/sections.js; hidden tabs stay mounted to keep their state */}
				<div hidden={tab !== "analyse"}>
					<IntroductionSection/>
					<PathsTrack
						inputs={<><ResumeSection/><AnalyseSection/><JDSection/></>}
						analysis={<AnalysisSection/>}
					/>
				</div>
				<div hidden={tab !== "tracker"}>
					<HistorySection/>
				</div>
				<div hidden={tab !== "portals"}>
					<ApplySection/>
				</div>
			</main>
			{!splashRemoved && (
				<SplashScreen onLoadComplete={handleSplashComplete} />
			)}
		</>
	);
}

export default App;