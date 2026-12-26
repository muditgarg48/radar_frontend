import React, { useRef, useState } from "react";
import './StoryCarousel.css';

// Slides share one slot and advance when the active indicator's fill animation ends (no timers).
// It keeps running through hover and focus; clicking a segment jumps there and restarts its fill.
export default function StoryCarousel({ slides, interval = 7 }) {

    const [index, setIndex] = useState(0);
    const touchStartX = useRef(null);
    const go = (step) => setIndex((current) => (current + step + slides.length) % slides.length);

    return (
        <div
            className="story-carousel"
            role="region"
            aria-roledescription="carousel"
            aria-label="About RaDAR"
            style={{ "--story-interval": `${interval}s` }}
            onTouchStart={(e) => { touchStartX.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => {
                const delta = e.changedTouches[0].clientX - touchStartX.current;
                if (Math.abs(delta) > 40) go(delta < 0 ? 1 : -1);
            }}
        >
            <div className="story-indicators" role="tablist">
                {slides.map((slide, i) => (
                    <button
                        key={slide.id}
                        role="tab"
                        aria-selected={i === index}
                        className={`story-indicator ${i === index ? "active" : ""} ${i < index ? "seen" : ""}`}
                        style={{ "--story-color": slide.color }}
                        onClick={() => setIndex(i)}
                    >
                        <span className="story-indicator-track">
                            {/* key restarts the fill whenever this slide becomes active again */}
                            <span key={i === index ? `active-${index}` : "idle"} className="story-indicator-fill" onAnimationEnd={() => go(1)}/>
                        </span>
                        <span className="story-indicator-label">{slide.title}</span>
                    </button>
                ))}
            </div>
            <div className="story-slides">
                {slides.map((slide, i) => (
                    <div
                        key={slide.id}
                        className={`story-slide ${i === index ? "active" : ""}`}
                        role="tabpanel"
                        aria-hidden={i !== index}
                        inert={i !== index}
                    >
                        {slide.content}
                    </div>
                ))}
            </div>
        </div>
    );
}
