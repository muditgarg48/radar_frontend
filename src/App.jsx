import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setRadarOnline, setRadarOffline, resetSession } from "./store/features/sessionSlice.js";
import axios from "axios";

import SplashScreen from "./components/SplashScreen/SplashScreen.jsx";
import HistorySection from "./sections/HistorySection/HistorySection.jsx";
import ResumeSection from "./sections/ResumeSection/ResumeSection.jsx";
import ApplySection from "./sections/ApplySection/ApplySection.jsx";
import IntroductionSection from "./sections/IntroductionSection/IntroductionSection.jsx";
import JDSection from "./sections/JDSection/JDSection.jsx";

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
		} catch (Exception) {
			dispatch(setRadarOffline("Client side error: "+Exception));
			console.error("Server ping failed:", Exception);
		}
	}

  	useEffect(() => {
		if (splashComplete) {
			checkServerStatus();
			const intervalId = setInterval(checkServerStatus, 14 * 60 * 1000);
			return () => clearInterval(intervalId);
		}
  	}, [deployment, splashComplete]);

	const [splashRemoved, setSplashRemoved] = useState(false);

	const handleSplashComplete = () => {
		setSplashComplete(true);
		setTimeout(() => {
			setSplashRemoved(true);
		}, 500);
	}

	return (
		<>
			<div>
				<IntroductionSection/>
				<HistorySection/>
				<ResumeSection/>
				<JDSection/>
				&nbsp;
				&nbsp;
				<ApplySection/>
			</div>
			{!splashRemoved && (
				<SplashScreen onLoadComplete={handleSplashComplete} />
			)}
		</>
	);
}

export default App;