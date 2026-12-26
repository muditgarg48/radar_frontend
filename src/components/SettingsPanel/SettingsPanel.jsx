import React, { useEffect, useId, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setLogoClientId } from "../../store/features/sessionSlice.js";
import { providers, getAISettings, saveAISettings, listModels } from "../../tools/aiSettings.js";
import ModelPicker from "./ModelPicker.jsx";
import "./SettingsPanel.css";

// what to run when a local model server can't be found
const localHelp = {
    ollama: [
        ["Install it from ollama.com/download, or on Linux", "curl -fsSL https://ollama.com/install.sh | sh"],
        ["Start it", "ollama serve"],
        ["Get a model", "ollama pull llama3.2"],
        ["Check it answers", "curl http://localhost:11434/v1/models"],
    ],
    vllm: [
        ["Install it (Linux with an NVIDIA GPU)", "pip install vllm"],
        ["Serve a model", "vllm serve Qwen/Qwen2.5-1.5B-Instruct --port 8000"],
        ["Check it answers", "curl http://localhost:8000/v1/models"],
    ],
};

const presetOf = (value) => providers.find((p) => p.value === value);

// stroke icons (Feather) naming what each field is for, so it reads at a glance
const icons = {
    endpoint: <><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></>,
    key: <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>,
    model: <><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></>,
    lock: <><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></>,
    reload: <><path d="M23 4v6h-6"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></>,
};
const Icon = ({ name, className = "settings-icon" }) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">{icons[name]}</svg>
);

function Field({ id, label, icon, optional, children }) {
    return (
        <div className="settings-field">
            <label htmlFor={id} className="fact-label">
                {label}{optional && <span className="settings-optional"> · optional</span>}
            </label>
            <div className="settings-line">
                <Icon name={icon}/>
                {children}
            </div>
        </div>
    );
}

// A side sheet for choosing which AI RaDAR uses. Providers are rows; the chosen one opens in place
// to hold its endpoint, key and model, with a status blip for whether the endpoint answered.
export default function SettingsPanel({ open, onClose }) {

    const id = useId();
    const dialogRef = useRef(null);
    const loadRun = useRef(0);
    const [saved, setSaved] = useState(null);
    const [form, setForm] = useState(null);
    const [check, setCheck] = useState({ state: "idle" }); // idle | loading | ok | error
    const [copied, setCopied] = useState(null);
    const [brokenLogos, setBrokenLogos] = useState([]);
    const dispatch = useDispatch();
    const { deployment, logoClientId } = useSelector((state) => state.session);

    const [localAllowed, setLocalAllowed] = useState(false);

    // BASE_URL has no trailing slash here ("/radar_frontend") but may have one elsewhere
    const logoOf = (p) => p.value === "radar" ? `${import.meta.env.BASE_URL.replace(/\/$/, "")}/favicon.svg`
        : p.domain && logoClientId && `https://cdn.brandfetch.io/${p.domain}?c=${logoClientId}`;

    // a provider's logo, or its monogram while the logo is missing or broken
    const mark = (p, className = "settings-mark") => logoOf(p) && !brokenLogos.includes(p.value)
        ? <img className={`${className} settings-logo`} src={logoOf(p)} alt=""
            onError={() => setBrokenLogos((b) => [...b, p.value])}/>
        : <span className={className} aria-hidden="true">{p.mark}</span>;

    const loadModels = async (settings) => {
        const run = ++loadRun.current; // a newer load (or provider switch) wins over a slow older one
        setCheck({ state: "loading" });
        try {
            const models = await listModels(settings);
            if (run !== loadRun.current) return;
            setCheck({ state: "ok", models });
            // local servers usually hold the one model the user pulled: pick it for them
            if (presetOf(settings.provider)?.local && models.length)
                setForm((f) => (f.model ? f : { ...f, model: models[0] }));
        } catch (error) {
            if (run === loadRun.current) setCheck({ state: "error", error: error.message });
        }
    };

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!open) {
            dialog.close();
            return;
        }
        dialog.showModal();
        // the logo CDN's client id, as CompanyLogo fetches it
        if (!logoClientId) fetch(deployment + "/get-logo-client-id")
            .then((r) => r.ok && r.text()).then((id) => id && dispatch(setLogoClientId(id))).catch(() => {});
        // Ollama and vLLM only work when this server may call localhost (it runs on the user's machine)
        fetch(deployment + "/ai-local").then((r) => r.json()).then((r) => setLocalAllowed(r.allowed === true)).catch(() => {});
        getAISettings().then((settings) => {
            setSaved(settings);
            setForm(settings);
            setCheck({ state: "idle" });
            if (settings.provider !== "radar") loadModels(settings);
        });
    }, [open]);

    const chooseProvider = (provider) => {
        const next = provider === saved.provider ? saved
            : { provider, endpoint: presetOf(provider).endpoint ?? "", model: "", key: "" };
        loadRun.current++;
        setForm(next);
        setCheck({ state: "idle" });
        if (presetOf(provider).local) loadModels(next);
    };

    const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

    const copy = (command) => {
        navigator.clipboard.writeText(command).then(() => setCopied(command), () => {});
    };

    const save = async (e) => {
        e.preventDefault();
        try {
            await saveAISettings(form);
            onClose();
        } catch {
            setCheck({ state: "error", error: "This browser couldn't store the settings securely." });
        }
    };

    const preset = form && presetOf(form.provider);
    const own = form && form.provider !== "radar";
    const showHelp = preset?.local && (check.state === "error" || check.models?.length === 0);

    // only errors need words; loading spins the reload icon and success shows as the model count
    const status = check.state === "error" ? check.error
        : check.state === "ok" && !check.models.length ? "Connected, but there are no models yet." : null;

    // the save button names what's still missing, so the footer alone says whether it's ready
    const unchanged = form && saved && ["provider", "endpoint", "model", "key"].every((k) => form[k] === saved[k]);
    const missing = own && (
        !form.endpoint.trim() ? "Add an endpoint"
        : !preset.local && form.provider !== "custom" && !form.key.trim() ? "Add your API key"
        : !form.model.trim() ? "Pick a model"
        : null);

    // a saved local provider stays listed, so whoever saved it can switch away
    const shownProviders = providers.filter((p) => !p.local || localAllowed || p.value === saved?.provider);
    const groups = [...new Set(shownProviders.map((p) => p.group))];

    const fields = own && {
        endpoint: (
            <Field key="endpoint" id={`${id}-endpoint`} label="Endpoint" icon="endpoint">
                <input id={`${id}-endpoint`} type="url" inputMode="url" required spellCheck="false"
                    value={form.endpoint} placeholder="https://…/v1" onChange={update("endpoint")}/>
            </Field>
        ),
        key: (
            <Field key="key" id={`${id}-key`} label="API key" icon="key" optional={preset.local || form.provider === "custom"}>
                <input id={`${id}-key`} type="password" autoComplete="off" spellCheck="false"
                    value={form.key} placeholder="Paste your key…" onChange={update("key")}/>
                <span className="settings-secure" title="Encrypted, and kept only in this browser">
                    <Icon name="lock" className="settings-secure-icon"/>Encrypted
                    <span className="visually-hidden">, and kept only in this browser</span>
                </span>
            </Field>
        ),
        model: (
            <Field key="model" id={`${id}-model`} label="Model" icon="model">
                <ModelPicker id={`${id}-model`} value={form.model} models={check.models}
                    onChange={(model) => setForm((f) => ({ ...f, model }))}/>
                <button type="button" className={`settings-icon-button ${check.state === "loading" ? "spinning" : ""}`}
                    aria-label={check.state === "loading" ? "Loading models" : "Load models"} title="Load models"
                    disabled={!form.endpoint || check.state === "loading"} onClick={() => loadModels(form)}>
                    <Icon name="reload" className="settings-reload-icon"/>
                </button>
            </Field>
        ),
    };
    // cloud: the key is what's missing; local and custom: where the model lives comes first
    const order = preset?.local || form?.provider === "custom" ? ["endpoint", "model", "key"] : ["key", "model", "endpoint"];

    return (
        <dialog id="settings-panel" ref={dialogRef} aria-labelledby={`${id}-title`} onClose={onClose}
            onClick={(e) => e.target === dialogRef.current && onClose()}>
            {form && (
                <form onSubmit={save}>
                    <div className="settings-body">
                        <header className="settings-header">
                            <div>
                                <p className="fact-label">Settings</p>
                                <h2 id={`${id}-title`}>Your AI</h2>
                                <p className="settings-lede">Pick who answers RaDAR's questions. Remembered on this browser.</p>
                            </div>
                            <button type="button" className="settings-close" aria-label="Close" onClick={onClose}>✕</button>
                        </header>

                        <div role="radiogroup" aria-labelledby={`${id}-title`}>
                            {groups.map((group) => (
                                <section key={group} className="settings-group">
                                    <h3 className="fact-label">{group}</h3>
                                    {shownProviders.filter((p) => p.group === group).map((p) => {
                                        const chosen = p.value === form.provider;
                                        return (
                                            <div key={p.value} className={`settings-provider ${chosen ? "chosen" : ""}`}>
                                                <label className="settings-option">
                                                    <input type="radio" className="visually-hidden" name={`${id}-provider`}
                                                        value={p.value} checked={chosen} onChange={() => chooseProvider(p.value)}/>
                                                    {mark(p)}
                                                    <span className="settings-name">
                                                        {p.label}
                                                        <small>{p.note}</small>
                                                    </span>
                                                    {p.value === saved.provider && <span className="settings-inuse">In use</span>}
                                                    {chosen && own && check.state !== "idle" &&
                                                        <span className={`settings-blip ${check.state}`} aria-hidden="true"/>}
                                                </label>

                                                {chosen && own && (
                                                    <div className="settings-connection">
                                                        {order.map((name) => fields[name])}
                                                        {status && (
                                                            <p className={`settings-status ${check.state}`} aria-live="polite">{status}</p>
                                                        )}
                                                        {showHelp && (
                                                            <div className="settings-help">
                                                                <p className="fact-label">Set up {p.label}</p>
                                                                <ol className="settings-steps">
                                                                    {localHelp[p.value].map(([step, command]) => (
                                                                        <li key={command}>
                                                                            {step}
                                                                            <span className="settings-command">
                                                                                <code>{command}</code>
                                                                                <button type="button" className="settings-copy"
                                                                                    onClick={() => copy(command)}>
                                                                                    {copied === command ? "Copied" : "Copy"}
                                                                                </button>
                                                                            </span>
                                                                        </li>
                                                                    ))}
                                                                </ol>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </section>
                            ))}
                        </div>
                    </div>

                    <footer className="settings-footer">
                        <button type="button" className="settings-cancel" onClick={onClose}>
                            {unchanged ? "Close" : "Cancel"}
                        </button>
                        {unchanged ? (
                            <button type="submit" className="settings-submit done" disabled>
                                <span aria-hidden="true">✓</span> In use
                            </button>
                        ) : missing ? (
                            <button type="submit" className="settings-submit missing" disabled>{missing}</button>
                        ) : (
                            <button type="submit" className="settings-submit">
                                Use {mark(preset, "settings-submit-mark")} {preset.label}
                            </button>
                        )}
                    </footer>
                </form>
            )}
        </dialog>
    );
}
