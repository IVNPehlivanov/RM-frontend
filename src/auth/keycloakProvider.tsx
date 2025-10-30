import { useEffect, useState } from "react";
import keycloak from "./keycloak";
import {registerOwner} from "../api/owner.tsx";

interface Props {
    children: React.ReactNode;
}

export default function KeycloakProvider({ children }: Props) {
    const [initialized, setInitialized] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        keycloak
            .init({ onLoad: "check-sso" })
            .then(async (authenticated) => {
                if (authenticated && keycloak.token) {
                    try {
                        // Call backend to register the owner
                        await registerOwner(keycloak.token);
                        console.log("✅ Owner registered successfully");
                        // If we landed on root after login, forward into post-login flow
                        if (window.location.pathname === "/") {
                            window.location.replace("/post-login");
                            return; // prevent flashing of children before redirect
                        }
                    } catch (err) {
                        console.error("⚠️ Owner registration failed:", err);
                    }
                }
                setInitialized(true);
            })
            .catch((err) => {
                console.error("❌ Keycloak init error:", err);
                setError(err instanceof Error ? err.message : String(err));
                setInitialized(true);
            });
    }, []);

    if (!initialized) {
        return (
            <div
                style={{
                    display: "flex",
                    height: "100vh",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.5rem",
                }}
            >
                Loading authentication...
            </div>
        );
    }

    if (error) {
        return (
            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    height: "100vh",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "2rem",
                }}
            >
                <h2 style={{ color: "red" }}>Authentication Error</h2>
                <p>{error}</p>
                <button
                    onClick={() => window.location.reload()}
                    style={{
                        marginTop: "1rem",
                        padding: "0.5rem 1rem",
                        fontSize: "1rem",
                        cursor: "pointer",
                    }}
                >
                    Retry
                </button>
            </div>
        );
    }

    return <>{children}</>;
}