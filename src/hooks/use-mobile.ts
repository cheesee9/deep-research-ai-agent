import { useSyncExternalStore } from "react";

const mobileQuery = "(width < 48rem)";

function subscribe(listener: () => void) {
    const media = window.matchMedia(mobileQuery);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
}

function getSnapshot() {
    return window.matchMedia(mobileQuery).matches;
}

export function useIsMobile() {
    return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
