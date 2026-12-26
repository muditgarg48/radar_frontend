import React from "react";
import { useDispatch } from "react-redux";
import { invalidateData } from "../../store/features/sessionSlice.js";
import StoryCarousel from "../../components/StoryCarousel/StoryCarousel.jsx";
import './IntroductionSection.css';

// chapters after the opening story; colour = the chapter's v1 colour
const chapters = [
    {
        id: "why-radar",
        title: "Why RaDAR?",
        color: "var(--success-color)",
        marker: "✓",
        lead: "Built by a job seeker, for job seekers.",
        points: [
            "Powered by Gen AI with only required content and additional resources",
            "Regular updates with market shifts",
        ],
    },
    {
        id: "why-not-chatgpt",
        title: "Why not ChatGPT?",
        color: "var(--soft-warning-color)",
        marker: "×",
        lead: "A chatbot makes you do the work.",
        points: [
            "Generic advice with unnecessary filler content",
            "Requires extensive Prompt Engineering for a close to ideal output",
            "No tracking system for job applications",
        ],
    },
    {
        id: "what-you-get",
        title: "What you get",
        color: "var(--button-color)",
        marker: "→",
        lead: "The whole application, in one place.",
        points: [
            "Resume analysis and instant actionable steps",
            "Job description breakdown with key role and company insights with additional document generation",
            "One stop shop for all job portals",
        ],
    },
    {
        id: "what-it-costs",
        title: "What it costs",
        color: "var(--text-color)",
        marker: "·",
        lead: "Nothing. Don't worry, it's free.",
        points: [
            "No sign-up and no paywall",
            "Your application history stays in your browser",
        ],
    },
];

const slides = [
    {
        id: "the-story",
        title: "The story",
        color: "var(--accent-ink)",
        content: (
            <p id="website-description">
                Today's job hunt is a perfect storm: <strong>mass layoffs</strong>, <strong>AI screening tools</strong>, and <strong>senior candidates competing for junior roles</strong>. As someone currently in the trenches, I built RaDAR to give you what most applicants lack, a data-driven edge. <em>Why not bring our own AI driven optimised tool?</em> This tool combines insights from recruiters, career coaches from various sources you encounter daily in your job search. From social media posts that give "advices" to my own notes from interviews, rejections, networking and application journey into one battle-tested platform.
            </p>
        ),
    },
    ...chapters.map((chapter) => ({
        id: chapter.id,
        title: chapter.title,
        color: chapter.color,
        content: (
            <div className="story-chapter" style={{ "--chapter-color": chapter.color }}>
                <p className="story-lead">{chapter.lead}</p>
                <ul className="story-points">
                    {chapter.points.map((point) => <li key={point} data-marker={chapter.marker}>{point}</li>)}
                </ul>
            </div>
        ),
    })),
];

export default function IntroductionSection() {

    const dispatch = useDispatch();

    function invalidateCookies () {
        dispatch(invalidateData());
    }

    return (
        <section id="introduction-section">
            <div id="intro-hero">
                <div id="intro-copy">
                    <div id="website-subtitle">Resume and Description Analysis Resource</div>
                    <h1 id="website-title">RaDAR</h1>
                    <StoryCarousel slides={slides}/>
                    <div id="intro-footer">
                        <button className="icon-action" onClick={invalidateCookies}>
                            <span className="icon-action-icon" aria-hidden="true">↺</span>
                            <span className="icon-action-label">Clear cookies</span>
                        </button>
                        <a className="icon-action" href="https://muditgarg48.github.io/" target="_blank" rel="noopener noreferrer">
                            <span className="icon-action-icon icon-action-external" aria-hidden="true">↗</span>
                            <span className="icon-action-label">
                                About the developer
                                <small>muditgarg48.github.io · opens in a new tab</small>
                            </span>
                        </a>
                    </div>
                </div>
                <div id="intro-radar" className="radar" aria-hidden="true">
                    <span className="radar-blip" style={{top: "28%", left: "62%"}}/>
                    <span className="radar-blip" style={{top: "64%", left: "30%", animationDelay: "1.5s"}}/>
                    <span className="radar-blip" style={{top: "72%", left: "70%", animationDelay: "3s"}}/>
                </div>
            </div>
        </section>
    );
}
