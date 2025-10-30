import Navbar from "../components/navbar";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import keycloak from "../auth/keycloak";
import {
    Container,
    Paper,
    Typography,
    TextField,
    Button,
    CircularProgress,
    Box,
    Alert,
} from "@mui/material";

interface CheckoutFormData {
    name: string;
    email: string;
    street: string;
    number: string;
    postalCode: string;
    city: string;
}

export default function CheckoutPage() {
    const navigate = useNavigate();
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<CheckoutFormData>();
    const [status, setStatus] = useState<string>("");

    async function onSubmit(data: CheckoutFormData) {
        setStatus("");
        try {
            const res = await fetch("http://localhost:8080/api/public/checkout", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {}),
                },
                credentials: "include",
                body: JSON.stringify(data),
            });

            if (!res.ok) throw new Error(`Checkout failed: ${res.status}`);

            const location = res.headers.get("Location") || res.headers.get("location");
            const locMatch = location?.match(/[\/]orders[\/]([0-9a-fA-F-]{36})/);
            if (locMatch && locMatch[1]) {
                navigate(`/order-confirmation/${locMatch[1]}`);
                return;
            }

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

                    <form onSubmit={handleSubmit(onSubmit)}>
                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                                gap: 2,
                            }}
                        >
                            <TextField
                                label="Name"
                                {...register("name", { required: "Name is required" })}
                                error={!!errors.name}
                                helperText={errors.name?.message}
                                fullWidth
                            />
                            <TextField
                                label="Email"
                                type="email"
                                {...register("email", { 
                                    required: "Email is required",
                                    pattern: {
                                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                        message: "Invalid email address"
                                    }
                                })}
                                error={!!errors.email}
                                helperText={errors.email?.message}
                                fullWidth
                            />
                            <TextField
                                label="Street"
                                {...register("street", { required: "Street is required" })}
                                error={!!errors.street}
                                helperText={errors.street?.message}
                                fullWidth
                                sx={{ gridColumn: { sm: "1 / span 1" } }}
                            />
                            <TextField
                                label="Number"
                                {...register("number", { required: "Number is required" })}
                                error={!!errors.number}
                                helperText={errors.number?.message}
                                fullWidth
                            />
                            <TextField
                                label="Postal Code"
                                {...register("postalCode", { required: "Postal code is required" })}
                                error={!!errors.postalCode}
                                helperText={errors.postalCode?.message}
                                fullWidth
                            />
                            <TextField
                                label="City"
                                {...register("city", { required: "City is required" })}
                                error={!!errors.city}
                                helperText={errors.city?.message}
                                fullWidth
                            />
                        </Box>

                        <Box display="flex" justifyContent="flex-end" mt={4}>
                            <Button
                                type="submit"
                                variant="contained"
                                color="primary"
                                size="large"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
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
                    </form>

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
