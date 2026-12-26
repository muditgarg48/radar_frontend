import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { sectionIds } from "./sections.js";

const edgeZone = 90; // px at the top and bottom covered by the navbar and glows

// Active = the section crossing the middle of the viewport.
// Visible = sections with any part between the two edge zones.
export default function useActiveSection() {
    const [active, setActive] = useState(sectionIds[0]);
    const [visible, setVisible] = useState("");
    const tab = useSelector((state) => state.session.tab);

    // re-measures when the tab changes, since that swaps the sections on screen without a scroll
    useEffect(() => {
        const update = () => {
            const middle = window.innerHeight / 2;
            const rects = sectionIds.map((id) => {
                const el = document.getElementById(id);
                // a section on the hidden side of the paths track, or in another tab, is not on screen
                return [id, el && !el.closest("[inert], [hidden]") ? el.getBoundingClientRect() : null];
            });
            const current = rects.find(([, rect]) => rect && rect.top <= middle && rect.bottom > middle);
            if (current) setActive(current[0]);
            // keep the last active section between sections, but not once its tab is gone
            else setActive((a) => rects.find(([id, rect]) => id === a && rect) ? a : "");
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
    }, [tab]);

    return { active, isVisible: (id) => visible.split(" ").includes(id) };
}
