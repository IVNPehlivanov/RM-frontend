import Navbar from "../components/navbar";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import keycloak from "../auth/keycloak";
import {
    Container,
    Paper,
    Typography,
    Grid,
    TextField,
    Button,
    CircularProgress,
    Box,
    Alert,
} from "@mui/material";

export default function CheckoutPage() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        name: "",
        email: "",
        street: "",
        number: "",
        postalCode: "",
        city: "",
    });
    const [status, setStatus] = useState<string>("");
    const [loading, setLoading] = useState(false);

    async function submit() {
        setLoading(true);
        setStatus("");
        try {
            const res = await fetch("http://localhost:8080/api/public/checkout", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {}),
                },
                credentials: "include",
                body: JSON.stringify(form),
            });

            if (!res.ok) throw new Error(`Checkout failed: ${res.status}`);

            // Try to extract Location header
            const location = res.headers.get("Location") || res.headers.get("location");
            const locMatch = location?.match(/[\/]orders[\/]([0-9a-fA-F-]{36})/);
            if (locMatch && locMatch[1]) {
                navigate(`/order-confirmation/${locMatch[1]}`);
                return;
            }

            // Try JSON body
            const jsonData = await res.clone().json().catch(() => null as any);
            const returnedId =
                jsonData?.orderId ||
                jsonData?.id ||
                jsonData?.order?.orderId ||
                null;
            if (returnedId) {
                navigate(`/order-confirmation/${returnedId}`);
                return;
            }

            // Fallback: raw text
            const raw = await res.text();
            const match = raw.match(
                /[0-9a-fA-F-]{8}-[0-9a-fA-F-]{4}-[0-9a-fA-F-]{4}-[0-9a-fA-F-]{4}-[0-9a-fA-F-]{12}/
            );
            if (match && match[0]) {
                navigate(`/order-confirmation/${match[0]}`);
                return;
            }

            setStatus("✅ Order placed! You will receive a confirmation email.");
        } catch (e: any) {
            setStatus(e.message ?? "Checkout failed");
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            <Navbar />
            <Container sx={{ mt: 8, mb: 8 }}>
                <Paper
                    sx={{
                        p: 4,
                        borderRadius: 3,
                        boxShadow: 3,
                        maxWidth: 700,
                        mx: "auto",
                    }}
                >
                    <Typography variant="h4" fontWeight={600} gutterBottom>
                        Checkout
                    </Typography>

                    <Typography variant="body2" color="text.secondary" mb={3}>
                        Please fill in your delivery information below.
                    </Typography>

                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Name"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                fullWidth
                                required
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Email"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                fullWidth
                                required
                            />
                        </Grid>
                        <Grid item xs={12} sm={8}>
                            <TextField
                                label="Street"
                                value={form.street}
                                onChange={(e) => setForm({ ...form, street: e.target.value })}
                                fullWidth
                                required
                            />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <TextField
                                label="Number"
                                value={form.number}
                                onChange={(e) => setForm({ ...form, number: e.target.value })}
                                fullWidth
                                required
                            />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <TextField
                                label="Postal Code"
                                value={form.postalCode}
                                onChange={(e) =>
                                    setForm({ ...form, postalCode: e.target.value })
                                }
                                fullWidth
                                required
                            />
                        </Grid>
                        <Grid item xs={12} sm={8}>
                            <TextField
                                label="City"
                                value={form.city}
                                onChange={(e) => setForm({ ...form, city: e.target.value })}
                                fullWidth
                                required
                            />
                        </Grid>
                    </Grid>

                    <Box display="flex" justifyContent="flex-end" mt={4}>
                        <Button
                            variant="contained"
                            color="primary"
                            size="large"
                            disabled={loading}
                            onClick={submit}
                        >
                            {loading ? (
                                <>
                                    <CircularProgress
                                        size={22}
                                        color="inherit"
                                        sx={{ mr: 1 }}
                                    />
                                    Processing...
                                </>
                            ) : (
                                "Place Order"
                            )}
                        </Button>
                    </Box>

                    {status && (
                        <Box mt={3}>
                            <Alert
                                severity={
                                    status.startsWith("✅") ? "success" : "error"
                                }
                            >
                                {status}
                            </Alert>
                        </Box>
                    )}
                </Paper>
            </Container>
        </>
    );
}
