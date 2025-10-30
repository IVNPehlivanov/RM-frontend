import { http } from "./http";

export async function uploadImage(file: File): Promise<string> {
    const form = new FormData();
    form.append("file", file);

    const { data } = await http.post("/api/owner/files", form, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    // Expecting { url: "https://..." } from backend
    let url: string | undefined =
        data?.url ||
        data?.secure_url ||
        data?.location ||
        data?.path ||
        data?.fileUrl ||
        data?.filename ||
        data?.name ||
        (typeof data === "string" ? data : undefined);

    if (!url) throw new Error("Upload succeeded but no URL was returned");

    // If backend returns only a filename/path, turn it into a public URL.
    if (!/^https?:\/\//i.test(url)) {
        // Normalize leading slash
        if (url.startsWith("/")) {
            url = `${http.defaults.baseURL}${url}`;
        } else {
            // Assume public files are served from /api/public/files/{fileName}
            url = `${http.defaults.baseURL}/api/public/files/${url}`;
        }
    }
    return url;
}


