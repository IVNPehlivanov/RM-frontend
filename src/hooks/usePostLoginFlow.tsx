import { useEffect } from "react";
import keycloak from "../auth/keycloak";
import { useNavigate } from "react-router-dom";

export function usePostLoginFlow() {
    const navigate = useNavigate();

    useEffect(() => {
        if (!keycloak.authenticated) return;

        console.log("🔐 Post-login flow started for:", keycloak.tokenParsed?.email);

        // Step 1 → ensure owner is registered (backend will create if missing)
        fetch("http://localhost:8080/api/owner", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${keycloak.token}`,
            },
        })
            .then((res) => {
                if (!res.ok) throw new Error("Failed to register owner");
                // Step 2 → now fetch owner info
                return fetch("http://localhost:8080/api/owner/me", {
                    headers: { Authorization: `Bearer ${keycloak.token}` },
                });
            })
            .then((res) => {
                if (!res.ok) throw new Error("Failed to fetch owner info");
                return res.json();
            })
            .then((owner) => {
                console.log("✅ Owner info:", owner);
                if (!owner.restaurantId) {
                    console.log("🚀 No restaurant yet → redirecting to creation page");
                    navigate("/create-restaurant");
                } else {
                    console.log("🍽️ Restaurant exists → redirecting to dashboard");
                    navigate("/dashboard");
                }
            })
            .catch((err) => {
                console.error("⚠️ Post-login flow failed:", err);
            });
    }, [navigate]);
}
