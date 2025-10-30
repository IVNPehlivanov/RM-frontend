import keycloak from "../auth/keycloak";
import Navbar from "../components/navbar";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DishesPage from "./dishesPage";
import {
    Container,
    Paper,
    Typography,
    CircularProgress,
    Button,
    Stack,
} from "@mui/material";

export default function OwnerDashboard() {
    const user = keycloak.tokenParsed;
    const [restaurantId, setRestaurantId] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const navigate = useNavigate();

    useEffect(() => {
        let cancelled = false;
        async function loadOwner() {
            try {
                const res = await fetch("http://localhost:8080/api/owner/me", {
                    headers: { Authorization: `Bearer ${keycloak.token ?? ""}` },
                });
                if (!res.ok) throw new Error("Failed to fetch owner info");
                const owner = await res.json();
                if (cancelled) return;
                if (!owner.restaurantId) {
                    navigate("/create-restaurant", { replace: true });
                    return;
                }
                setRestaurantId(owner.restaurantId);
            } catch (e) {
                console.error(e);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        loadOwner();
        return () => {
            cancelled = true;
        };
    }, [navigate]);

    if (loading) {
        return (
            <Container sx={{ mt: 8 }}>
                <Navbar />
                <Paper sx={{ p: 4, mt: 6, textAlign: "center" }}>
                    <CircularProgress color="primary" />
                    <Typography mt={2}>Loading your dashboard...</Typography>
                </Paper>
            </Container>
        );
    }

    if (restaurantId) {
        return (
            <>
                <Navbar />
                <Container sx={{ mt: 6 }}>
                    <Paper sx={{ p: 5, borderRadius: 3, boxShadow: 3 }}>
                        <Typography variant="h4" color="primary" gutterBottom>
                            Welcome, {user?.name || "Owner"} 👋
                        </Typography>

                        <Stack direction="row" spacing={2} mb={3}>
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={() => navigate("/orders")}
                            >
                                View Orders
                            </Button>
                        </Stack>

                        <DishesPage restaurantId={restaurantId} />
                    </Paper>
                </Container>
            </>
        );
    }

    return null;
}
