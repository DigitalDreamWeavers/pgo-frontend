export interface FetchError extends Error {
    status?: number;
    info?: any;
}

export async function fetcher(url: string) {
    // Always use local /api endpoint which is proxied to Laravel backend via next.config.ts rewrites
    // This ensures cookies work since the API appears to be same-origin
    const fullUrl = url.startsWith("http") ? url : `/api${url.startsWith("/") ? url : "/" + url}`;

    const res = await fetch(fullUrl, {
        credentials: "include", // Include cookies automatically
        headers: {
            "Accept": "application/json",
            "Content-Type": "application/json",
        },
    });

    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        const error = new Error(errorData.message || errorData.error || "An error occurred while fetching data.") as FetchError;
        error.status = res.status;
        error.info = errorData;
        throw error;
    }

    return res.json();
}
