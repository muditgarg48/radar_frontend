import React, { useEffect, useId, useRef, useState } from "react";
import './SwipeStage.css';

// Centre content with a panel on each side. A panel slides over the centre (blurred behind it)
// on a swipe from its side, a horizontal trackpad swipe, or a click on its glowing edge.
// Either side may be left out; its gutter goes with it.
export default function SwipeStage({ label, left, right, backLabel = "Back to resume", children }) {

    const [side, setSide] = useState(null);
    const id = useId();
    const panels = Object.fromEntries(Object.entries({ left, right }).filter(([, panel]) => panel));
    const panelRefs = { left: useRef(null), right: useRef(null) };
    const touch = useRef(null);
    const wheel = useRef({ dx: 0, last: 0, locked: false });

    // positive = rightward motion: reveals the left panel, or dismisses the right one
    const swipe = (direction) => {
        if (direction > 0) setSide(side === "right" ? null : left ? "left" : side);
        else setSide(side === "left" ? null : right ? "right" : side);
    };

    useEffect(() => {
        if (side) panelRefs[side].current.focus({ preventScroll: true });
    }, [side]); // eslint-disable-line react-hooks/exhaustive-deps

    const onWheel = (e) => {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
        const w = wheel.current;
        // one gesture = wheel events with no 300ms gap; its momentum tail must not fire again
        if (e.timeStamp - w.last > 300) { w.dx = 0; w.locked = false; }
        w.last = e.timeStamp;
        if (w.locked) return;
        w.dx += e.deltaX;
        if (Math.abs(w.dx) > 60) { w.locked = true; swipe(-w.dx); }
    };

    return (
        <div
            className={`swipe-stage ${side ? `open-${side}` : ""} ${left ? "" : "no-left"} ${right ? "" : "no-right"}`}
            role="region"
            aria-label={label}
            onWheel={onWheel}
            onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
            onTouchEnd={(e) => {
                const dx = e.changedTouches[0].clientX - touch.current.x;
                const dy = e.changedTouches[0].clientY - touch.current.y;
                if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) swipe(dx);
            }}
            onKeyDown={(e) => { if (e.key === "Escape") setSide(null); }}
        >
            <div className="swipe-stage-center" inert={side !== null}>{children}</div>
            {Object.entries(panels).map(([name, panel]) => (
                <React.Fragment key={name}>
                    <button
                        className={`glow-light swipe-stage-edge edge-${name}`}
                        aria-expanded={side === name}
                        aria-controls={`${id}-${name}`}
                        onClick={() => setSide(side === name ? null : name)}
                    >
                        <span>{panel.label}</span>
                    </button>
                    <div
                        id={`${id}-${name}`}
                        ref={panelRefs[name]}
                        tabIndex={-1}
                        className={`swipe-stage-panel panel-${name}`}
                        role="dialog"
                        aria-label={panel.label}
                        inert={side !== name}
                        // the faded, blurred part of the panel is "outside": clicking it goes back
                        onClick={(e) => { if (e.target === e.currentTarget) setSide(null); }}
                    >
                        <div className="swipe-stage-panel-body">
                            <div className="swipe-stage-panel-head">
                                <span className="section-subsection-heading">{panel.label}</span>
                                <button className="link-button" onClick={() => setSide(null)}>{backLabel}</button>
                            </div>
                            {panel.content}
                        </div>
                    </div>
                </React.Fragment>
            ))}
        </div>
    );
}
