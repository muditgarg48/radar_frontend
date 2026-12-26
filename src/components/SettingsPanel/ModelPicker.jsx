import React, { useEffect, useId, useRef, useState } from "react";

// A model field that is both typed into and picked from: the loaded ids filter as you type, each shown
// as its name with the vendor prefix muted ("google/" gemma-3-4b-it). Lives inside a .settings-line.
// Keyboard: arrows open and move, Enter picks, Esc closes the list (not the whole panel).
export default function ModelPicker({ id, value, models, onChange }) {

    const listId = useId();
    const listRef = useRef(null);
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState(""); // what was typed since opening; empty shows every model
    const [active, setActive] = useState(0);

    const all = models ?? [];
    const shown = query ? all.filter((m) => m.toLowerCase().includes(query.trim().toLowerCase())) : all;

    const show = () => {
        setQuery("");
        setActive(Math.max(0, all.indexOf(value)));
        setOpen(true);
    };

    const pick = (model) => {
        onChange(model);
        setOpen(false);
    };

    const onKey = (e) => {
        if (!open) {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); show(); }
            return;
        }
        const moves = {
            ArrowDown: () => setActive((i) => Math.min(shown.length - 1, i + 1)),
            ArrowUp: () => setActive((i) => Math.max(0, i - 1)),
            Enter: () => shown[active] && pick(shown[active]),
            Escape: () => setOpen(false),
        };
        if (!moves[e.key] || (e.key === "Enter" && !shown[active])) return;
        e.preventDefault(); // Enter would submit the form, Esc would close the dialog
        e.stopPropagation();
        moves[e.key]();
    };

    // an opened list near the sheet's bottom would sit under the footer: bring it into view
    useEffect(() => {
        if (open) listRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }, [open]);

    // keep the highlighted option in view, scrolling only the list
    useEffect(() => {
        const list = listRef.current;
        const option = open && document.getElementById(`${listId}-${active}`);
        if (!list || !option) return;
        if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop;
        else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight)
            list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight;
    }, [open, active, listId]);

    return (
        <>
            <input id={id} type="text" role="combobox" required autoComplete="off" spellCheck="false"
                aria-autocomplete="list" aria-expanded={open} aria-controls={listId}
                aria-activedescendant={open && shown[active] ? `${listId}-${active}` : undefined}
                value={value} placeholder="Pick or type a model…"
                onChange={(e) => { onChange(e.target.value); setQuery(e.target.value); setActive(0); setOpen(true); }}
                onClick={() => !open && show()} onKeyDown={onKey} onBlur={() => setOpen(false)}/>
            {all.length > 0 && (
                <span className="settings-count" title={`${all.length} models available`}>
                    {open && query ? `${shown.length}/${all.length}` : all.length}
                </span>
            )}
            <button type="button" className="settings-icon-button" tabIndex={-1} aria-label="Show models"
                aria-expanded={open} onMouseDown={(e) => e.preventDefault()}
                onClick={() => { if (open) setOpen(false); else { show(); document.getElementById(id).focus(); } }}>
                <span className="model-picker-chevron" aria-hidden="true"/>
            </button>
            {open && (
                <ul id={listId} ref={listRef} role="listbox" className="model-picker-menu" aria-label="Models">
                    {shown.length ? shown.map((model, index) => {
                        const cut = model.lastIndexOf("/") + 1;
                        return (
                            <li key={model} id={`${listId}-${index}`} role="option" aria-selected={model === value}
                                className={index === active ? "active" : ""}
                                onMouseDown={(e) => e.preventDefault()} onPointerMove={() => setActive(index)}
                                onClick={() => pick(model)}>
                                <span className="model-picker-text">
                                    {cut > 0 && <span className="model-picker-vendor">{model.slice(0, cut)}</span>}
                                    {model.slice(cut)}
                                </span>
                            </li>
                        );
                    }) : (
                        <li className="model-picker-empty" role="presentation">
                            {all.length ? "No match. What you typed is used as is." : "Load models to see the list."}
                        </li>
                    )}
                </ul>
            )}
        </>
    );
}
