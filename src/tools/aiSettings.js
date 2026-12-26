import store from "../store/store.js";

// The user's own AI: provider, endpoint, model and API key, kept in this browser.
// The key is encrypted with AES-GCM under a non-extractable key held in IndexedDB, so the saved
// localStorage value is useless when copied elsewhere. Scripts running on this page can still use it.

// group and note feed the settings panel's list; its disc shows the logo at `domain` (Brandfetch),
// falling back to the `mark` monogram while the logo loads or if it fails
export const providers = [
    { value: "radar", label: "RaDAR default", mark: "R", group: "Built in", note: "Gemini, on RaDAR's own key" },
    { value: "openai", label: "OpenAI", mark: "O", domain: "openai.com", group: "Cloud", note: "api.openai.com", endpoint: "https://api.openai.com/v1" },
    { value: "claude", label: "Claude", mark: "C", domain: "claude.ai", group: "Cloud", note: "Anthropic · api.anthropic.com", endpoint: "https://api.anthropic.com/v1" },
    { value: "gemini", label: "Google Gemini", mark: "G", domain: "gemini.google.com", group: "Cloud", note: "Your own Gemini key", endpoint: "https://generativelanguage.googleapis.com/v1beta/openai" },
    { value: "nvidia", label: "NVIDIA", mark: "N", domain: "nvidia.com", group: "Cloud", note: "integrate.api.nvidia.com", endpoint: "https://integrate.api.nvidia.com/v1" },
    { value: "openrouter", label: "OpenRouter", mark: "OR", domain: "openrouter.ai", group: "Cloud", note: "Hundreds of models, one key", endpoint: "https://openrouter.ai/api/v1" },
    { value: "ollama", label: "Ollama", mark: "Ol", domain: "ollama.com", group: "On your machine", note: "localhost:11434", endpoint: "http://localhost:11434/v1", local: true },
    { value: "vllm", label: "vLLM", mark: "vL", domain: "vllm.ai", group: "On your machine", note: "localhost:8000", endpoint: "http://localhost:8000/v1", local: true },
    { value: "custom", label: "Custom", mark: "{ }", group: "Anything else", note: "Any OpenAI-compatible URL", endpoint: "" },
];

const STORAGE = "RADAR_AI_SETTINGS";
const DEFAULT = { provider: "radar", endpoint: "", model: "", key: "" };

const keyStore = (mode, run) => new Promise((resolve, reject) => {
    const open = indexedDB.open("radar", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("keys");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
        const req = run(open.result.transaction("keys", mode).objectStore("keys"));
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    };
});

async function cryptoKey() {
    const saved = await keyStore("readonly", (s) => s.get("ai"));
    if (saved) return saved;
    const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    await keyStore("readwrite", (s) => s.put(key, "ai"));
    return key;
}

async function encrypt(text) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await cryptoKey(), new TextEncoder().encode(text));
    return btoa(String.fromCharCode(...iv, ...new Uint8Array(data)));
}

async function decrypt(packed) {
    const bytes = Uint8Array.from(atob(packed), (c) => c.charCodeAt(0));
    const data = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(0, 12) }, await cryptoKey(), bytes.slice(12));
    return new TextDecoder().decode(data);
}

async function load() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE));
        if (!saved) return DEFAULT;
        // a cleared IndexedDB leaves a key nobody can read: the user enters it again
        return { ...saved, key: saved.key ? await decrypt(saved.key).catch(() => "") : "" };
    } catch {
        return DEFAULT;
    }
}

let current = load();

export const getAISettings = () => current;

export async function saveAISettings(settings) {
    if (settings.provider === "radar") localStorage.removeItem(STORAGE);
    else localStorage.setItem(STORAGE, JSON.stringify({ ...settings, key: settings.key && await encrypt(settings.key) }));
    current = Promise.resolve(settings.provider === "radar" ? DEFAULT : settings);
}

const headersFor = (s) => s.provider === "radar" ? {} : {
    "X-AI-Endpoint": s.endpoint,
    "X-AI-Model": s.model,
    ...(s.key && { "X-AI-Key": s.key }),
};

// fetch() to RaDAR's server, carrying the user's AI settings when they set their own
export async function aiFetch(path, init) {
    const headers = { ...init?.headers, ...headersFor(await current) };
    return fetch(store.getState().session.deployment + path, { ...init, headers });
}

// the model ids at an endpoint, for settings the user hasn't saved yet
export async function listModels(settings) {
    const response = await fetch(store.getState().session.deployment + "/ai-models", { headers: headersFor(settings) })
        .catch(() => { throw new Error("Couldn't reach RaDAR's server."); });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error ?? `RaDAR's server answered ${response.status}.`);
    return body.models;
}
