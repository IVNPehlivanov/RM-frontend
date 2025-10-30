import Navbar from "../components/navbar";
import { useParams } from "react-router-dom";
import { usePublicOrderStatus } from "../hooks/usePublicOrderStatus";
import BackButton from "../components/BackButton";
import {
    Container,
    Paper,
    Typography,
    Stepper,
    Step,
    StepLabel,
    CircularProgress,
    Box,
    Stack,
    Chip,
    Alert,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DeliveryDiningIcon from "@mui/icons-material/DeliveryDining";
import LocalDiningIcon from "@mui/icons-material/LocalDining";
import CancelIcon from "@mui/icons-material/Cancel";
import PendingIcon from "@mui/icons-material/Pending";

const STAGES = ["NEW", "ACCEPTED", "READY", "PICKED_UP", "REJECTED"] as const;

export default function TrackOrderPage() {
    const { orderId } = useParams<{ orderId: string }>();
    if (!orderId)
        return (
            <Typography color="error" align="center" mt={6}>
                Invalid order
            </Typography>
        );

    const { data, isLoading, isError } = usePublicOrderStatus(orderId);
    const status =
        data?.status ??
        (isLoading ? "LOADING" : isError ? "ERROR" : "NEW");

    return (
        <>
            <Navbar />
            <Container sx={{ mt: 6, mb: 8 }}>
                <Paper
                    sx={{
                        p: 4,
                        borderRadius: 3,
                        boxShadow: 3,
                        maxWidth: 700,
                        mx: "auto",
                    }}
                >
                    <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={3}
                    >
                        <Typography variant="h4" fontWeight={600}>
                            Track Your Order
                        </Typography>
                        <BackButton />
                    </Stack>

                    {isLoading && (
                        <Box textAlign="center" mt={4}>
                            <CircularProgress />
                            <Typography mt={2}>Loading order status...</Typography>
                        </Box>
                    )}

                    {isError && (
                        <Alert severity="error" sx={{ mt: 2 }}>
                            Failed to load order status.
                        </Alert>
                    )}

                    {!isLoading && !isError && (
                        <>
                            <ProgressStepper status={status} />
                            <Box mt={3}>
                                <Chip
                                    label={`Current Status: ${labelFor(status)}`}
                                    color={
                                        status === "REJECTED"
                                            ? "error"
                                            : status === "READY" || status === "PICKED_UP"
                                                ? "primary"
                                                : "info"
                                    }
                                />
                            </Box>
                            <Typography color="text.secondary" mt={2}>
                                Order ID: {orderId}
                            </Typography>
                            <Typography mt={1}>
                                This page updates automatically every ~4 seconds.
                            </Typography>
                        </>
                    )}
                </Paper>
            </Container>
        </>
    );
}

/* ---------------------- Stepper ---------------------- */
function ProgressStepper({ status }: { status: string }) {
    const activeIndex = STAGES.indexOf((status as any) ?? "NEW");
    const isRejected = status === "REJECTED";

    const icons: Record<string, JSX.Element> = {
        NEW: <PendingIcon />,
        ACCEPTED: <LocalDiningIcon />,
        READY: <CheckCircleIcon />,
        PICKED_UP: <DeliveryDiningIcon />,
        REJECTED: <CancelIcon />,
    };

    return (
        <Stepper
            alternativeLabel
            activeStep={isRejected ? STAGES.length - 1 : activeIndex}
            sx={{
                mt: 4,
                "& .MuiStepLabel-label": {
                    color: "text.secondary",
                    "&.Mui-active": {
                        color: "text.primary",
                    },
                },
            }}
        >
            {STAGES.map((s, idx) => (
                <Step
                    key={s}
                    completed={!isRejected && idx <= activeIndex && s !== "REJECTED"}
                    sx={{
                        "& .MuiStepIcon-root": {
                            color:
                                isRejected && s === "REJECTED"
                                    ? "#ef4444"
                                    : idx <= activeIndex
                                        ? "#0284c7"
                                        : "#e5e7eb",
                        },
                    }}
                >
                    <StepLabel icon={icons[s]}>{labelFor(s)}</StepLabel>
                </Step>
            ))}
        </Stepper>
    );
}

/* ---------------------- Labels ---------------------- */
function labelFor(s: string) {
    switch (s) {
        case "NEW":
            return "Waiting Confirmation";
        case "ACCEPTED":
            return "Accepted";
        case "READY":
            return "Ready for Pickup";
        case "PICKED_UP":
            return "Picked Up / En Route";
        case "REJECTED":
            return "Rejected";
        default:
            return s;
    }
}
