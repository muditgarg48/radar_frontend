import React, { useState, useEffect, useRef, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setRadarOnline, setRadarOffline } from "../../store/features/sessionSlice.js";
import { statusOnline, statusOffline } from "../../store/features/sessionSlice.js";
import axios from "axios";
import ClipLoader from "react-spinners/ClipLoader";
import BeatLoader from "react-spinners/BeatLoader";
import BarLoader from "react-spinners/BarLoader";
import CircleLoader from "react-spinners/CircleLoader";
import GridLoader from "react-spinners/GridLoader";
import MoonLoader from "react-spinners/MoonLoader";
import PulseLoader from "react-spinners/PulseLoader";
import './SplashScreen.css';

const PROGRESS_UPDATE_INTERVAL = 50;
const STATUS_CHECK_INTERVAL = 1000;
const LONG_WAIT_CHECK_INTERVAL = 500;
const LONG_WAIT_THRESHOLD = 5;
const TRANSITION_DELAY = 50;
const COMPLETION_DELAY = 200;
const FAST_ANIMATION_STEPS = 20;
const FAST_ANIMATION_INTERVAL = 20;

const getStatusMessage = (progress) => {
    if (progress < 10) return "Checking server status...";
    if (progress < 30) return "Spinning the backend server back up...";
    if (progress < 60) return "Loading all the necessary libraries and functionalities...";
    if (progress < 65) return "Validating caches...";
    if (progress < 85) return "Loading application history and job portal data...";
    if (progress < 99) return "Requesting final backend success message from Render...";
    return "Almost there...";
};

const getLoader = (progress, loading) => {
    const loaderProps = { color: "grey", loading, size: 150 };
    
    if (progress < 10) return <ClipLoader {...loaderProps} />;
    if (progress < 30) return <BeatLoader {...loaderProps} />;
    if (progress < 60) return <BarLoader {...loaderProps} width={150} />;
    if (progress < 65) return <CircleLoader {...loaderProps} />;
    if (progress < 85) return <GridLoader {...loaderProps} />;
    if (progress < 99) return <MoonLoader {...loaderProps} />;
    return <PulseLoader {...loaderProps} />;
};

const calculateProgress = (elapsed) => {
    if (elapsed < 5) return (elapsed / 5) * 60;
    if (elapsed < 15) return 60 + ((elapsed - 5) / 10) * 30;
    return 90 + Math.min(((elapsed - 15) / 15) * 9, 9);
};

const handleCompletion = (onLoadComplete) => {
    setTimeout(onLoadComplete, TRANSITION_DELAY);
};

export default function SplashScreen({ onLoadComplete }) {
    const dispatch = useDispatch();
    const deployment = useSelector((state) => state.session.deployment);
    const serverStatus = useSelector((state) => state.session.serverStatus);
    
    const [progress, setProgress] = useState(0);
    const [errorMessage, setErrorMessage] = useState(null);
    const [errorDetails, setErrorDetails] = useState(null);
    const [showErrorDetails, setShowErrorDetails] = useState(false);
    const [isComplete, setIsComplete] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    
    const progressIntervalRef = useRef(null);
    const statusCheckIntervalRef = useRef(null);
    const longWaitCheckIntervalRef = useRef(null);
    const startTimeRef = useRef(Date.now());
    const fastCompleteRef = useRef(false);
    const progressRef = useRef(0);
    const onLoadCompleteRef = useRef(onLoadComplete);
    const reached99TimeRef = useRef(null);
    const longWaitMessageShownRef = useRef(false);

    useEffect(() => {
        onLoadCompleteRef.current = onLoadComplete;
    }, [onLoadComplete]);

    useEffect(() => {
        progressRef.current = progress;
    }, [progress]);

    const stopAllLoading = useCallback(() => {
        [progressIntervalRef, statusCheckIntervalRef, longWaitCheckIntervalRef].forEach(ref => {
            if (ref.current) {
                clearInterval(ref.current);
                ref.current = null;
            }
        });
    }, []);

    const setError = useCallback((message, details) => {
        setErrorMessage(message);
        setErrorDetails(details);
        stopAllLoading();
    }, [stopAllLoading]);

    const clearError = useCallback(() => {
        setErrorMessage(null);
        setErrorDetails(null);
        setShowErrorDetails(false);
    }, []);

    const completeLoading = useCallback(() => {
        setProgress(100);
        setStatusMessage("Ready!");
        setTimeout(() => {
            setIsComplete(true);
            handleCompletion(onLoadCompleteRef.current);
        }, COMPLETION_DELAY);
    }, []);

    const checkServerStatus = useCallback(async () => {
        try {
            const response = await axios.get(deployment + "/hello-server");
            if (response.status === 200) {
                dispatch(setRadarOnline());
                return true;
            }
            const errorDetail = "Server side error: " + JSON.stringify(response);
            dispatch(setRadarOffline(errorDetail));
            setError("RaDAR is offline. Please try again later.", errorDetail);
            return false;
        } catch (Exception) {
            const errorDetail = "Client side error: " + (Exception.message || Exception.toString());
            dispatch(setRadarOffline(errorDetail));
            setError("Unable to connect to RaDAR. Please check your connection.", errorDetail);
            return false;
        }
    }, [deployment, dispatch, setError]);

    const updateProgress = useCallback(() => {
        if (errorMessage) return;
        
        const elapsed = (Date.now() - startTimeRef.current) / 1000;
        const targetProgress = Math.min(calculateProgress(elapsed), 99);
        setProgress(targetProgress);
    }, [errorMessage]);

    const fastCompleteTo100 = useCallback(() => {
        if (fastCompleteRef.current) return;
        fastCompleteRef.current = true;

        if (progressIntervalRef.current) {
            clearInterval(progressIntervalRef.current);
            progressIntervalRef.current = null;
        }

        const currentProgress = progressRef.current;
        const increment = (100 - currentProgress) / FAST_ANIMATION_STEPS;
        let current = currentProgress;

        const fastInterval = setInterval(() => {
            current += increment;
            if (current >= 100) {
                setProgress(100);
                clearInterval(fastInterval);
                completeLoading();
            } else {
                setProgress(current);
            }
        }, FAST_ANIMATION_INTERVAL);
    }, [completeLoading]);

    useEffect(() => {
        checkServerStatus().then((isOnline) => {
            if (isOnline && progressRef.current < 100 && !fastCompleteRef.current) {
                fastCompleteTo100();
            }
        });

        progressIntervalRef.current = setInterval(updateProgress, PROGRESS_UPDATE_INTERVAL);

        statusCheckIntervalRef.current = setInterval(async () => {
            const isOnline = await checkServerStatus();
            if (isOnline && progressRef.current < 100 && !fastCompleteRef.current) {
                fastCompleteTo100();
            }
        }, STATUS_CHECK_INTERVAL);

        return stopAllLoading;
    }, [deployment, checkServerStatus, updateProgress, fastCompleteTo100, stopAllLoading]);

    useEffect(() => {
        if (errorMessage) stopAllLoading();
    }, [errorMessage, stopAllLoading]);

    useEffect(() => {
        if (!errorMessage && !isComplete) {
            setStatusMessage(getStatusMessage(progress));
        }
    }, [progress, errorMessage, isComplete]);

    useEffect(() => {
        if (progress >= 99 && reached99TimeRef.current === null && !isComplete) {
            reached99TimeRef.current = Date.now();
            
            if (!longWaitCheckIntervalRef.current) {
                longWaitCheckIntervalRef.current = setInterval(() => {
                    if (progressRef.current >= 99 && !longWaitMessageShownRef.current && reached99TimeRef.current && !isComplete) {
                        const timeAt99 = (Date.now() - reached99TimeRef.current) / 1000;
                        if (timeAt99 > LONG_WAIT_THRESHOLD) {
                            setStatusMessage("Sometimes Render free tier takes a bit longer to load. Please bear with us");
                            longWaitMessageShownRef.current = true;
                            if (longWaitCheckIntervalRef.current) {
                                clearInterval(longWaitCheckIntervalRef.current);
                                longWaitCheckIntervalRef.current = null;
                            }
                        }
                    } else if (isComplete || progressRef.current >= 100) {
                        if (longWaitCheckIntervalRef.current) {
                            clearInterval(longWaitCheckIntervalRef.current);
                            longWaitCheckIntervalRef.current = null;
                        }
                    }
                }, LONG_WAIT_CHECK_INTERVAL);
            }
        }
        
        return () => {
            if (longWaitCheckIntervalRef.current) {
                clearInterval(longWaitCheckIntervalRef.current);
                longWaitCheckIntervalRef.current = null;
            }
        };
    }, [progress, isComplete]);

    useEffect(() => {
        if (serverStatus === statusOnline) {
            if (errorMessage) clearError();
            if (progressRef.current < 100 && !isComplete && !fastCompleteRef.current) {
                setStatusMessage("Ready!");
                fastCompleteTo100();
            }
        } else if (serverStatus === statusOffline && !errorMessage) {
            setError(
                "RaDAR went offline. Please wait while we reconnect...",
                "The server is currently unavailable. This may be due to the server being in sleep mode (free tier) or experiencing issues."
            );
        }
    }, [serverStatus, isComplete, errorMessage, fastCompleteTo100, clearError, setError]);

    return (
        <div className={`splash-screen ${isComplete ? 'splash-exiting' : ''}`}>
            <div className="splash-content">
                <div id="website-title">RaDAR</div>
                <h3 id="website-subtitle">Resume and Description Analysis Resource</h3>
                
                {!errorMessage && (
                    <>
                        <div className="splash-loader">
                            {getLoader(progress, !isComplete)}
                        </div>
                        {statusMessage && (
                            <div className="splash-status-message">{statusMessage}</div>
                        )}
                    </>
                )}
                
                <div className="splash-progress-container">
                    <div className="splash-progress-bar">
                        <div 
                            className={`splash-progress-fill ${errorMessage ? 'splash-progress-fill-error' : ''}`}
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    <div className="splash-progress-text">{Math.round(progress)}%</div>
                </div>
                
                {errorMessage && (
                    <div className="splash-error-container">
                        <div className="splash-error-details-container">
                            <button 
                                className="splash-error-details-toggle"
                                onClick={() => setShowErrorDetails(!showErrorDetails)}
                            >
                                {showErrorDetails ? '▼' : '▶'} {errorMessage}
                            </button>
                            {showErrorDetails && errorDetails && (
                                <div className="splash-error-details">
                                    <div className="splash-error-details-text">{errorDetails}</div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
