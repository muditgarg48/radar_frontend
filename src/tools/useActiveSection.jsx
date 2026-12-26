import { useEffect, useState } from "react";
import { sectionIds } from "./sections.js";

const edgeZone = 90; // px at the top and bottom covered by the navbar and glows

// Active = the section crossing the middle of the viewport.
// Visible = sections with any part between the two edge zones.
export default function useActiveSection() {
    const [active, setActive] = useState(sectionIds[0]);
    const [visible, setVisible] = useState("");

    useEffect(() => {
        const update = () => {
            const middle = window.innerHeight / 2;
            const rects = sectionIds.map((id) => {
                const el = document.getElementById(id);
                // a section on the hidden side of the paths track is not on screen
                return [id, el && !el.closest("[inert]") ? el.getBoundingClientRect() : null];
            });
            const current = rects.find(([, rect]) => rect && rect.top <= middle && rect.bottom > middle);
            if (current) setActive(current[0]);
            // a joined string so React skips re-rendering when nothing changed
            setVisible(rects
                .filter(([, rect]) => rect && rect.top < window.innerHeight - edgeZone && rect.bottom > edgeZone)
                .map(([id]) => id)
                .join(" "));
        };
        update();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        return () => {
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, []);

    return { active, isVisible: (id) => visible.split(" ").includes(id) };
}
