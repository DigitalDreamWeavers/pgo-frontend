export interface FetchError extends Error {
    status?: number;
    info?: any;
}

export async function fetcher(url: string) {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
    const fullUrl = url.startsWith("http") ? url : `${baseUrl}${url}`;

    const res = await fetch(fullUrl, {
        credentials: "include",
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
