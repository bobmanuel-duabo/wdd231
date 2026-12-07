const storageKey = "duabo-hub-saved-services";

export function getSavedServices() {
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");

        if (!Array.isArray(saved)) {
            return [];
        }

        return [...new Set(saved.filter((id) => typeof id === "string"))];
    } catch {
        return [];
    }
}

export function saveServices(ids) {
    try {
        localStorage.setItem(storageKey, JSON.stringify(ids));
        return true;
    } catch {
        return false;
    }
}