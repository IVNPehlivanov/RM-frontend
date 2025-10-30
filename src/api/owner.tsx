export async function registerOwner(token: string) {
    const response = await fetch("http://localhost:8080/api/owner", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error(`Failed to register owner: ${response.status}`);
    }

    return await response.json();
}