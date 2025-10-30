import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/navbar";
import {
    Container,
    Paper,
    Typography,
    Stack,
    Button,
    Box,
} from "@mui/material";

export default function OrderConfirmationPage() {
    const { orderId } = useParams<{ orderId: string }>();
    const navigate = useNavigate();

    useEffect(() => {
        if (orderId) {
            try {
                localStorage.setItem("kdg:lastOrderId", orderId);
            } catch {}
        }
    }, [orderId]);

    const trackingUrl = `${window.location.origin}/track/${orderId}`;

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(trackingUrl);
            alert("Tracking link copied to clipboard");
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <>
            <Navbar />
            <Container sx={{ mt: 6 }}>
                <Paper sx={{ maxWidth: 720, mx: "auto", p: 4, borderRadius: 3, textAlign: "center" }}>
                    <Typography variant="h4" fontWeight={700} gutterBottom color="success.main">
                        Order confirmed 🎉
                    </Typography>
                    <Typography variant="body1" color="text.secondary" gutterBottom>
                        Your order has been placed successfully.
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1 }}>
                        Order ID: <strong>{orderId}</strong>
                    </Typography>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} justifyContent="center" sx={{ mt: 3 }}>
                        <Button variant="contained" color="primary" onClick={() => navigate(`/track/${orderId}`)}>
                            Track Order
                        </Button>
                        <Button variant="outlined" onClick={copyLink}>Copy Tracking Link</Button>
                    </Stack>

                    <Box sx={{ mt: 3 }}>
                        <Button variant="text" onClick={() => navigate("/explore")}>Continue browsing</Button>
                    </Box>
                </Paper>
            </Container>
        </>
    );
}


