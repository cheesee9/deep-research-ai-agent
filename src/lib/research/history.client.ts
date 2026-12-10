import { useMemo, useSyncExternalStore } from "react";

type ResearchSession = { id: string; title: string; questions?: string[] };

const historyKey = "deepresearch:conversations";
const emptyHistory = "[]";
const historyListeners = new Set<() => void>();
let unsavedHistory: string | undefined;

function subscribeToHistory(listener: () => void) {
    historyListeners.add(listener);

    function handleStorage(event: StorageEvent) {
        if (event.key === historyKey || event.key === null) listener();
    }

    window.addEventListener("storage", handleStorage);
    return () => {
        historyListeners.delete(listener);
        window.removeEventListener("storage", handleStorage);
    };
}

function readHistory() {
    try {
        return (
            unsavedHistory ??
            window.localStorage.getItem(historyKey) ??
            emptyHistory
        );
    } catch {
        return unsavedHistory ?? emptyHistory;
    }
}

function parseHistory(snapshot: string): ResearchSession[] {
    try {
        const history: unknown = JSON.parse(snapshot);
        if (!Array.isArray(history)) return [];

        return history.filter(
            (entry): entry is ResearchSession =>
                entry !== null &&
                typeof entry === "object" &&
                typeof entry.id === "string" &&
                typeof entry.title === "string",
        );
    } catch {
        return [];
    }
}

export function useResearchHistory() {
    const snapshot = useSyncExternalStore(
        subscribeToHistory,
        readHistory,
        () => null,
    );
    return useMemo(
        () => (snapshot === null ? null : parseHistory(snapshot)),
        [snapshot],
    );
}

export function createLocalResearchSession(title: string, questions: string[]) {
    const session = { id: crypto.randomUUID(), title, questions };
    const snapshot = JSON.stringify([session, ...parseHistory(readHistory())]);

    try {
        window.localStorage.setItem(historyKey, snapshot);
        unsavedHistory = undefined;
    } catch {
        unsavedHistory = snapshot;
    }

    historyListeners.forEach((listener) => listener());
    return session;
}
