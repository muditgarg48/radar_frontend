import React, { useEffect, useId, useRef, useState } from "react";
import "./Dropdown.css";

// A bare-text dropdown in the site's style: an optional muted label, the chosen value, a drawn chevron,
// and a floating menu. Options may carry a `color`, shown as a dot (statuses).
// Keyboard: arrows/Home/End move, Enter/Space pick, Esc/Tab close. The menu is fixed-positioned
// so scrolling containers (like the tracker popup) never clip it; it closes on outside scroll.
export default function Dropdown({ label, ariaLabel, value, options, onChange, align = "start", className = "" }) {

    const id = useId();
    const buttonRef = useRef(null);
    const listRef = useRef(null);
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);
    const [position, setPosition] = useState(null);

    const selectedIndex = Math.max(0, options.findIndex((opt) => opt.value === value));
    const selected = options[selectedIndex];

    const openMenu = () => {
        const rect = buttonRef.current.getBoundingClientRect();
        const MENU = 200, ROOM = 330; // menu's min width and its max height, roughly
        // stay on screen: right-align only when there's room to the left, open upward near the bottom
        const x = align === "end" && rect.right >= MENU
            ? { right: document.documentElement.clientWidth - rect.right }
            : { left: Math.max(8, rect.left) };
        const y = rect.bottom + ROOM > window.innerHeight && rect.top > ROOM
            ? { bottom: window.innerHeight - rect.top + 6 }
            : { top: rect.bottom + 6 };
        setPosition({ ...x, ...y });
        setActive(selectedIndex);
        setOpen(true);
    };

    const close = (refocus = true) => {
        setOpen(false);
        if (refocus) buttonRef.current?.focus();
    };

    const choose = (index) => {
        if (options[index].value !== value) onChange(options[index].value);
        close();
    };

    useEffect(() => {
        if (!open) return;
        listRef.current?.focus({ preventScroll: true });
        const onPointer = (e) => {
            if (!listRef.current?.contains(e.target) && !buttonRef.current?.contains(e.target)) close(false);
        };
        const onScroll = (e) => { if (!listRef.current?.contains(e.target)) close(false); };
        document.addEventListener("pointerdown", onPointer);
        window.addEventListener("scroll", onScroll, true);
        window.addEventListener("resize", onScroll);
        return () => {
            document.removeEventListener("pointerdown", onPointer);
            window.removeEventListener("scroll", onScroll, true);
            window.removeEventListener("resize", onScroll);
        };
    }, [open]);

    // keep the highlighted option in view in long menus; scrolls only the menu (scrollIntoView
    // would scroll the page too, and an outside scroll closes the menu)
    useEffect(() => {
        const list = listRef.current;
        const option = open && document.getElementById(`${id}-${active}`);
        if (!list || !option) return;
        if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop;
        else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight)
            list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight;
    }, [open, active, id]);

    const onButtonKey = (e) => {
        if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
            e.preventDefault();
            openMenu();
        }
    };

    const onListKey = (e) => {
        const last = options.length - 1;
        const moves = {
            ArrowDown: () => setActive((i) => Math.min(last, i + 1)),
            ArrowUp: () => setActive((i) => Math.max(0, i - 1)),
            Home: () => setActive(0),
            End: () => setActive(last),
            Enter: () => choose(active),
            " ": () => choose(active),
            Escape: () => close(),
            Tab: () => close(false),
        };
        if (moves[e.key]) {
            if (e.key !== "Tab") e.preventDefault();
            moves[e.key]();
        }
    };

    return (
        <div className={`dropdown ${className}`}>
            <button ref={buttonRef} type="button" className="dropdown-button"
                aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-list`}
                aria-label={ariaLabel ? `${ariaLabel}: ${selected?.label}` : undefined}
                style={selected?.color ? { "--dot": selected.color } : undefined}
                onClick={() => (open ? close() : openMenu())} onKeyDown={onButtonKey}>
                {label && <span className="dropdown-label">{label}</span>}
                <span className={`dropdown-value ${selected?.color ? "has-dot" : ""}`}>{selected?.label}</span>
                <span className="dropdown-chevron" aria-hidden="true"/>
            </button>
            {open && (
                <ul ref={listRef} id={`${id}-list`} role="listbox" tabIndex={-1} className="dropdown-menu"
                    aria-label={ariaLabel ?? label} aria-activedescendant={`${id}-${active}`}
                    style={position} onKeyDown={onListKey}>
                    {options.map((opt, index) => (
                        <li key={opt.value} id={`${id}-${index}`} role="option" aria-selected={opt.value === value}
                            className={`dropdown-option ${index === active ? "active" : ""}`}
                            style={opt.color ? { "--dot": opt.color } : undefined}
                            onPointerMove={() => setActive(index)} onClick={() => choose(index)}>
                            <span className={opt.color ? "has-dot" : ""}>{opt.label}</span>
                            {opt.hint != null && <span className="dropdown-hint">{opt.hint}</span>}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
