import { useEffect, useState } from "react";
import keycloak from "../auth/keycloak";
import { useNavigate } from "react-router-dom";
import { useOrders } from "../hooks/useOrders";
import { useAcceptOrder } from "../hooks/useAcceptOrder";
import { useRejectOrder } from "../hooks/useRejectOrder";
import { useMarkReady } from "../hooks/useMarkReady";
import Navbar from "../components/navbar";
import BackButton from "../components/BackButton";

import {
    Container,
    Paper,
    Typography,
    Tabs,
    Tab,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Box,
    Button,
    Stack,
    Divider,
    TextField,
} from "@mui/material";

export default function OrdersPage() {
    const navigate = useNavigate();
    const token = keycloak.token ?? "";
    const [restaurantId, setRestaurantId] = useState<string | null>(null);

    useEffect(() => {
        fetch("http://localhost:8080/api/owner/me", {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((r) => (r.ok ? r.json() : Promise.reject("owner/me failed")))
            .then((owner) => {
                if (!owner?.restaurantId)
                    return navigate("/create-restaurant", { replace: true });
                setRestaurantId(owner.restaurantId);
            })
            .catch((e) => console.error(e));
    }, [navigate, token]);

    if (!restaurantId) {
        return (
            <Container sx={{ mt: 6 }}>
                <Navbar />
                <Paper sx={{ p: 4, mt: 6, textAlign: "center" }}>
                    <CircularProgress color="primary" />
                    <Typography mt={2}>Loading orders...</Typography>
                </Paper>
            </Container>
        );
    }

    return <OrdersForRestaurant restaurantId={restaurantId} token={token} />;
}

function OrdersForRestaurant({
                                 restaurantId,
                                 token,
                             }: {
    restaurantId: string;
    token: string;
}) {
    const { data: orders, isLoading, isError } = useOrders(restaurantId);
    const accept = useAcceptOrder();
    const reject = useRejectOrder();
    const ready = useMarkReady();

    const [rejectReason, setRejectReason] = useState<string>("");
    const [tab, setTab] = useState<"active" | "ready" | "rejected">("active");

    const filtered = (orders ?? []).filter((o) => {
        const status = (o.status || "").toUpperCase();
        const isPending =
            status === "NEW" ||
            status === "PENDING" ||
            status === "PENDING_CONFIRMATION" ||
            status === "WAITING_CONFIRMATION" ||
            status === "REQUESTED";
        if (tab === "active") return isPending || status === "ACCEPTED";
        if (tab === "ready") return o.status === "READY";
        return o.status === "REJECTED";
    });

    return (
        <>
            <Navbar />
            <Container sx={{ mt: 6 }}>
                <Paper sx={{ p: 5, borderRadius: 3, boxShadow: 3 }}>
                    <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={3}
                    >
                        <Typography variant="h4" fontWeight={600}>
                            Orders
                        </Typography>
                        <BackButton to="/dashboard" />
                    </Stack>

                    {/* Tabs */}
                    <Tabs
                        value={tab}
                        onChange={(_, v) => setTab(v)}
                        sx={{ mb: 3 }}
                        textColor="primary"
                        indicatorColor="primary"
                    >
                        <Tab label="Pending / Accepted" value="active" />
                        <Tab label="Ready" value="ready" />
                        <Tab label="Rejected" value="rejected" />
                    </Tabs>

                    {/* Loading / Error states */}
                    {isLoading && (
                        <Box textAlign="center" py={4}>
                            <CircularProgress />
                        </Box>
                    )}
                    {isError && (
                        <Typography color="error" align="center">
                            Failed to load orders
                        </Typography>
                    )}

                    {/* Orders list */}
                    <Stack spacing={2}>
                        {filtered.map((o) => (
                            <Card key={o.orderId} variant="outlined" sx={{ borderRadius: 2 }}>
                                <CardContent>
                                    <Stack
                                        direction="row"
                                        justifyContent="space-between"
                                        alignItems="center"
                                    >
                                        <Box>
                                            <Typography fontWeight={600}>
                                                Order #{o.orderId.slice(0, 8)}
                                            </Typography>
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                                sx={{ fontSize: 13 }}
                                            >
                                                {new Date(o.createdAt ?? Date.now()).toLocaleString()}
                                            </Typography>
                                        </Box>
                                        <Chip
                                            label={o.status}
                                            color={chipColor(o.status)}
                                            variant="outlined"
                                        />
                                    </Stack>

                                    <Divider sx={{ my: 1.5 }} />

                                     <Box sx={{ mb: 1 }}>
                                         {o.items?.map((it: any, idx: number) => (
                                             <Typography key={idx} sx={{ fontSize: 15, color: "text.primary" }}>
                                                 {it.quantity} × {it.name}
                                             </Typography>
                                         ))}
                                     </Box>

                                     <Box mt={1}>
                                         <Typography variant="body2" color="text.secondary">
                                             {o.customerName}{" "}
                                             {o.customerEmail ? `· ${o.customerEmail}` : ""}
                                         </Typography>
                                     </Box>

                                    {isActiveStatus(o.status) && (
                                        <Stack
                                            direction={{ xs: "column", sm: "row" }}
                                            spacing={1.5}
                                            mt={2}
                                        >
                                            {isPendingStatus(o.status) && (
                                                <Button
                                                    variant="contained"
                                                    color="success"
                                                    onClick={() => accept.mutate(o.orderId)}
                                                >
                                                    Accept
                                                </Button>
                                            )}
                                            {String(o.status).toUpperCase() === "ACCEPTED" && (
                                                <Button
                                                    variant="contained"
                                                    color="primary"
                                                    onClick={() => ready.mutate(o.orderId)}
                                                >
                                                    Mark Ready
                                                </Button>
                                            )}
                                            <TextField
                                                size="small"
                                                fullWidth
                                                placeholder="Reject reason"
                                                value={rejectReason}
                                                onChange={(e) => setRejectReason(e.target.value)}
                                            />
                                            <Button
                                                variant="outlined"
                                                color="error"
                                                onClick={() =>
                                                    reject.mutate({
                                                        orderId: o.orderId,
                                                        reason: rejectReason || "No reason provided",
                                                    })
                                                }
                                            >
                                                Reject
                                            </Button>
                                        </Stack>
                                    )}
                                </CardContent>
                            </Card>
                        ))}

                        {!filtered.length && !isLoading && (
                            <Typography align="center" color="text.secondary" py={4}>
                                No orders in this tab.
                            </Typography>
                        )}
                    </Stack>
                </Paper>
            </Container>
        </>
    );
}

/* ------------------ Helper Functions ------------------ */
function chipColor(status?: string) {
    switch (status) {
        case "NEW":
            return "info";
        case "ACCEPTED":
            return "success";
        case "READY":
            return "primary";
        case "REJECTED":
            return "error";
        default:
            return "default";
    }
}

function isPendingStatus(status?: string) {
    const s = (status || "").toUpperCase();
    return (
        s === "NEW" ||
        s === "PENDING" ||
        s === "PENDING_CONFIRMATION" ||
        s === "WAITING_CONFIRMATION" ||
        s === "REQUESTED"
    );
}

function isActiveStatus(status?: string) {
    const s = (status || "").toUpperCase();
    return isPendingStatus(s) || s === "ACCEPTED";
}

// price helpers removed for restaurant context (no pricing shown)
