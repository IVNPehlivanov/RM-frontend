import { http } from "./http";

export async function uploadImage(file: File): Promise<string> {
    const form = new FormData();
    form.append("file", file);

    const { data } = await http.post("/api/owner/files", form, {
        headers: { "Content-Type": "multipart/form-data" },
    });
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

    if (!/^https?:\/\//i.test(url)) {
        if (url.startsWith("/")) {
            url = `${http.defaults.baseURL}${url}`;
        } else {
            url = `${http.defaults.baseURL}/api/public/files/${url}`;
        }
    }
    return url;
}


