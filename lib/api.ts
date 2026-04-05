const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
const INTERNAL_API_URL = "/api/backend";
const PRACTICE_CACHE_TTL_MS = 2 * 60 * 1000;
const practiceCache = new Map<string, { expiresAt: number; data: unknown }>();

function readPracticeCache<T>(key: string): T | null {
    const memoryEntry = practiceCache.get(key);

    if (memoryEntry && memoryEntry.expiresAt > Date.now()) {
        return memoryEntry.data as T;
    }

    if (memoryEntry) {
        practiceCache.delete(key);
    }

    if (typeof window === "undefined") {
        return null;
    }

    const raw = window.sessionStorage.getItem(key);

    if (!raw) {
        return null;
    }

    try {
        const parsed = JSON.parse(raw) as { expiresAt: number; data: T };

        if (parsed.expiresAt <= Date.now()) {
            window.sessionStorage.removeItem(key);
            return null;
        }

        practiceCache.set(key, parsed as { expiresAt: number; data: unknown });
        return parsed.data;
    } catch {
        window.sessionStorage.removeItem(key);
        return null;
    }
}

function writePracticeCache<T>(key: string, data: T, ttlMs = PRACTICE_CACHE_TTL_MS) {
    const entry = {
        expiresAt: Date.now() + ttlMs,
        data,
    };

    practiceCache.set(key, entry);

    if (typeof window !== "undefined") {
        window.sessionStorage.setItem(key, JSON.stringify(entry));
    }
}

function clearPracticeCache() {
    ["practice:full-mocks", "practice:section:READING_WRITING", "practice:section:MATH"].forEach((key) => {
        practiceCache.delete(key);

        if (typeof window !== "undefined") {
            window.sessionStorage.removeItem(key);
        }
    });
}

async function getCachedPracticeData<T>(key: string, endpoint: string) {
    const cached = readPracticeCache<T>(key);

    if (cached !== null) {
        return cached;
    }

    const response = await apiRequest(endpoint) as T;
    writePracticeCache(key, response);
    return response;
}

export const getStorageUrl = (path: string) => {
    if (!path) return "";
    if (path.startsWith("http")) return path;
    const baseUrl = API_URL.replace("/api", "");
    return `${baseUrl}/storage/${path}`;
};

export async function apiRequest(endpoint: string, options: RequestInit = {}) {
    const headers = {
        "Content-Type": "application/json",
        "Accept": "application/json",
        ...options.headers,
    };

    const response = await fetch(`${INTERNAL_API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || "Something went wrong");
    }

    return response.json();
}

async function authRequest(endpoint: string, options: RequestInit = {}) {
    const response = await fetch(endpoint, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
            ...options.headers,
        },
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || "Something went wrong");
    }

    return response.json();
}

// Practice & Mock Exams
export const getPracticeSections = () => apiRequest("/practice/sections");
export const getSectionMocks = (category: string) => getCachedPracticeData(`practice:section:${category}`, `/practice/sections/${category}/mocks`);
export const getFullMocks = () => getCachedPracticeData("practice:full-mocks", "/practice/mock-exams");
export const getMockDetails = (id: string) => apiRequest(`/practice/mock-exams/${id}`);
export async function startMock(id: string) {
    clearPracticeCache();
    return apiRequest(`/practice/mock-exams/${id}/start`, { method: "POST" });
}
export async function submitMock(id: string, data: unknown) {
    const response = await apiRequest(`/practice/mock-exams/${id}/submit`, {
        method: "POST",
        body: JSON.stringify(data)
    });
    clearPracticeCache();
    return response;
}
export const getUserAnalytics = () => apiRequest("/practice/analytics");
export const getMe = () => authRequest("/api/auth/session");
export const getReview = (attemptId: string) => apiRequest(`/practice/attempts/${attemptId}/review`);
export const getLatestFeedbacks = () => apiRequest("/feedbacks/latest");
export const submitFeedback = (content: string) => apiRequest("/feedbacks", {
    method: "POST",
    body: JSON.stringify({ content })
});
export const loginWithPassword = (payload: { email: string; password: string }) => authRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
});
export const registerWithPassword = (payload: { name: string; email: string; password: string; password_confirmation: string }) => authRequest("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
});
export const logoutSession = () => authRequest("/api/auth/logout", {
    method: "POST",
});

export async function prefetchPracticeCatalog() {
    await Promise.allSettled([
        getSectionMocks("READING_WRITING"),
        getSectionMocks("MATH"),
        getFullMocks(),
    ]);
}
