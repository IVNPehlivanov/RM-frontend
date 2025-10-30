import axios from "axios";
import keycloak from "../auth/keycloak";

export const http = axios.create({
    baseURL: "http://localhost:8080",
    withCredentials: true,
    headers: { "Content-Type": "application/json" },
});

http.interceptors.request.use((config) => {
    if (keycloak.token) {
        config.headers = config.headers ?? {};
        (config.headers as any).Authorization = `Bearer ${keycloak.token}`;
    }
    return config;
});


