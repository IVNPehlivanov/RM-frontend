import Navbar from "../components/navbar";
import { useParams, useNavigate } from "react-router-dom";
import { usePublicOrderStatus } from "../hooks/usePublicOrderStatus";
import { useEffect, useState } from "react";
import {
    Container,
    Paper,
    Typography,
    CircularProgress,
    Box,
    Stack,
    Chip,
    Alert,
    LinearProgress,
    IconButton,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DeliveryDiningIcon from "@mui/icons-material/DeliveryDining";
import LocalDiningIcon from "@mui/icons-material/LocalDining";
import CancelIcon from "@mui/icons-material/Cancel";
import PendingIcon from "@mui/icons-material/Pending";
import RadioButtonCheckedIcon from "@mui/icons-material/RadioButtonChecked";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

const STAGES = ["NEW", "ACCEPTED", "IN_DELIVERY", "DELIVERED", "REJECTED"] as const;

export default function TrackOrderPage() {
    const { orderId } = useParams<{ orderId: string }>();
    const navigate = useNavigate();
    const [prevStatus, setPrevStatus] = useState<string | null>(null);
    const [statusChanged, setStatusChanged] = useState(false);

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

    // Detect status changes
    useEffect(() => {
        if (status && status !== prevStatus && prevStatus !== null) {
            setStatusChanged(true);
            setTimeout(() => setStatusChanged(false), 2000);
        }
        if (status) setPrevStatus(status);
    }, [status, prevStatus]);

    const getLastUpdateTime = () => {
        if (!data?.lastUpdated) return null;
        try {
            const date = new Date(data.lastUpdated);
            return date.toLocaleTimeString();
        } catch {
            return null;
        }
    };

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
                        position: "relative",
                        transition: statusChanged ? "all 0.3s ease" : "none",
                        border: statusChanged ? "2px solid #0284c7" : "none",
                    }}
                >
                    <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={3}
                    >
                        <Stack direction="row" alignItems="center" spacing={2}>
                            <IconButton
                                onClick={() => navigate(-1)}
                                sx={{
                                    backgroundColor: "#f3f4f6",
                                    color: "#374151",
                                    "&:hover": {
                                        backgroundColor: "#e5e7eb",
                                        transform: "translateX(-2px)",
                                    },
                                    transition: "all 0.2s ease",
                                }}
                            >
                                <ArrowBackIcon />
                            </IconButton>
                            <Typography variant="h4" fontWeight={600}>
                                Track Your Order
                            </Typography>
                        </Stack>
                    </Stack>

                    {/* Live indicator */}
                    <Stack direction="row" spacing={1} alignItems="center" mb={2}>
                        <Box
                            sx={{
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                bgcolor: "#10b981",
                                animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
                                "@keyframes pulse": {
                                    "0%, 100%": { opacity: 1 },
                                    "50%": { opacity: 0.5 },
                                },
                            }}
                        />
                        <Typography variant="caption" color="text.secondary">
                            Live updates every 4 seconds
                        </Typography>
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
                            {/* Progress bar */}
                            <Box sx={{ mb: 3 }}>
                                <LinearProgress
                                    variant="determinate"
                                    value={getProgressValue(status)}
                                    sx={{
                                        height: 8,
                                        borderRadius: 4,
                                        bgcolor: "#e5e7eb",
                                        "& .MuiLinearProgress-bar": {
                                            borderRadius: 4,
                                            transition: "transform 0.6s ease",
                                        },
                                    }}
                                />
                            </Box>

                            <ModernProgressTimeline status={status} rejectionReason={data?.reason} />

                            {statusChanged && (
                                <Alert
                                    severity="success"
                                    sx={{
                                        mt: 2,
                                        animation: "slideDown 0.4s ease",
                                        "@keyframes slideDown": {
                                            from: { opacity: 0, transform: "translateY(-10px)" },
                                            to: { opacity: 1, transform: "translateY(0)" },
                                        },
                                    }}
                                >
                                    Status updated! 🎉
                                </Alert>
                            )}

                            <Box mt={3}>
                                <Chip
                                    icon={<RadioButtonCheckedIcon />}
                                    label={`${labelFor(
                                        status === "READY" 
                                            ? "IN_DELIVERY" 
                                            : status === "PICKED_UP" 
                                                ? "DELIVERED" 
                                                : status
                                    )}`}
                                    color={
                                        status === "REJECTED"
                                            ? "error"
                                            : status === "READY" || status === "IN_DELIVERY" || status === "PICKED_UP" || status === "DELIVERED"
                                                ? "success"
                                                : status === "ACCEPTED"
                                                    ? "primary"
                                                    : "info"
                                    }
                                    sx={{
                                        fontSize: "0.95rem",
                                        fontWeight: 600,
                                        py: 2.5,
                                        px: 1,
                                        animation: statusChanged ? "pulse 0.6s ease" : "none",
                                        "@keyframes pulse": {
                                            "0%, 100%": { transform: "scale(1)" },
                                            "50%": { transform: "scale(1.05)" },
                                        },
                                    }}
                                />
                            </Box>

                            <Stack direction="row" justifyContent="space-between" mt={3}>
                                <Typography variant="body2" color="text.secondary">
                                    Order ID: <strong>{orderId}</strong>
                                </Typography>
                                {getLastUpdateTime() && (
                                    <Typography variant="body2" color="text.secondary">
                                        Last updated: {getLastUpdateTime()}
                                    </Typography>
                                )}
                            </Stack>
                        </>
                    )}
                </Paper>
            </Container>
        </>
    );
}

/* ---------------------- Progress Value ---------------------- */
function getProgressValue(status: string): number {
    // Map READY to IN_DELIVERY and PICKED_UP to DELIVERED since they transition quickly
    let mappedStatus = status;
    if (status === "READY") mappedStatus = "IN_DELIVERY";
    if (status === "PICKED_UP") mappedStatus = "DELIVERED";
    
    // If rejected, only count NEW and REJECTED (2 stages)
    if (mappedStatus === "REJECTED") {
        return 100; // Rejected is the final stage in its path
    }
    
    // For normal flow, exclude REJECTED from calculation
    const normalStages = STAGES.filter((s) => s !== "REJECTED");
    const index = normalStages.indexOf(mappedStatus as any);
    if (index === -1) return 0;
    return ((index + 1) / normalStages.length) * 100;
}

/* ---------------------- Modern Timeline ---------------------- */
function ModernProgressTimeline({ status, rejectionReason }: { status: string; rejectionReason?: string }) {
    // Map READY to IN_DELIVERY and PICKED_UP to DELIVERED since they transition quickly
    let displayStatus = status;
    if (status === "READY") displayStatus = "IN_DELIVERY";
    if (status === "PICKED_UP") displayStatus = "DELIVERED";
    const activeIndex = STAGES.indexOf((displayStatus as any) ?? "NEW");
    const isRejected = displayStatus === "REJECTED";

    const stageConfig: Record<string, { icon: JSX.Element; color: string; bgColor: string }> = {
        NEW: {
            icon: <PendingIcon sx={{ fontSize: 28 }} />,
            color: "#6b7280",
            bgColor: "#f3f4f6",
        },
        ACCEPTED: {
            icon: <LocalDiningIcon sx={{ fontSize: 28 }} />,
            color: "#3b82f6",
            bgColor: "#dbeafe",
        },
        IN_DELIVERY: {
            icon: <DeliveryDiningIcon sx={{ fontSize: 28 }} />,
            color: "#10b981",
            bgColor: "#d1fae5",
        },
        DELIVERED: {
            icon: <CheckCircleIcon sx={{ fontSize: 28 }} />,
            color: "#10b981",
            bgColor: "#d1fae5",
        },
        REJECTED: {
            icon: <CancelIcon sx={{ fontSize: 28 }} />,
            color: "#ef4444",
            bgColor: "#fee2e2",
        },
    };

    return (
        <Box sx={{ mt: 4, mb: 2 }}>
            <Box
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 2,
                    position: "relative",
                    "&::before": {
                        content: '""',
                        position: "absolute",
                        left: 28,
                        top: 60,
                        bottom: 60,
                        width: 3,
                        background: isRejected
                            ? "linear-gradient(to bottom, #10b981 0%, #ef4444 100%)"
                            : "linear-gradient(to bottom, #10b981 0%, #3b82f6 50%, #e5e7eb 100%)",
                        backgroundSize: "100%",
                        backgroundPosition: "0% 0%",
                        transition: "background-position 0.8s ease",
                        borderRadius: 2,
                        zIndex: 0,
                    },
                }}
            >
                {(() => {
                    // If rejected, only show NEW → REJECTED path
                    if (isRejected) {
                        const visibleStages = ["NEW", "REJECTED"];
                        return visibleStages.map((stage, idx) => {
                            const config = stageConfig[stage];
                            const isActive = stage === "REJECTED";
                            const isCompleted = stage === "NEW"; // NEW is completed when rejected
                            return (
                                <TimelineItem
                                    key={stage}
                                    stage={stage}
                                    config={config}
                                    isActive={isActive}
                                    isCompleted={isCompleted}
                                    isRejected={true}
                                    delay={idx * 0.1}
                                    rejectionReason={stage === "REJECTED" ? rejectionReason : undefined}
                                />
                            );
                        });
                    }

                    // Otherwise, show normal flow: NEW → ACCEPTED → IN_DELIVERY → DELIVERED (exclude REJECTED)
                    const normalStages = STAGES.filter((s) => s !== "REJECTED");
                    return normalStages.map((stage, idx) => {
                        const originalIdx = STAGES.indexOf(stage);
                        const isActive = originalIdx === activeIndex;
                        const isCompleted = originalIdx < activeIndex;
                        const config = stageConfig[stage];
                        return (
                            <TimelineItem
                                key={stage}
                                stage={stage}
                                config={config}
                                isActive={isActive}
                                isCompleted={isCompleted}
                                isRejected={false}
                                delay={idx * 0.1}
                                rejectionReason={undefined}
                            />
                        );
                    });
                })()}
            </Box>
        </Box>
    );
}

function TimelineItem({
    stage,
    config,
    isActive,
    isCompleted,
    isRejected,
    delay,
    rejectionReason,
}: {
    stage: string;
    config: { icon: JSX.Element; color: string; bgColor: string };
    isActive: boolean;
    isCompleted: boolean;
    isRejected: boolean;
    delay: number;
    rejectionReason?: string;
}) {
    return (
        <Box
            sx={{
                display: "flex",
                alignItems: "flex-start",
                gap: 2,
                position: "relative",
                zIndex: 1,
                animation: `slideInLeft 0.5s ease ${delay}s both`,
                "@keyframes slideInLeft": {
                    from: { opacity: 0, transform: "translateX(-20px)" },
                    to: { opacity: 1, transform: "translateX(0)" },
                },
            }}
        >
            {/* Icon Circle */}
            <Box
                sx={{
                    position: "relative",
                    width: 56,
                    height: 56,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: isRejected
                        ? config.bgColor
                        : isActive
                            ? config.bgColor
                            : isCompleted
                                ? "#d1fae5"
                                : "#f3f4f6",
                    color: isRejected
                        ? config.color
                        : isActive
                            ? config.color
                            : isCompleted
                                ? "#10b981"
                                : "#9ca3af",
                    border: isActive
                        ? `3px solid ${config.color}`
                        : isCompleted
                            ? "3px solid #10b981"
                            : "3px solid transparent",
                    boxShadow: isActive
                        ? `0 0 0 8px ${config.bgColor}40, 0 4px 12px rgba(0,0,0,0.1)`
                        : isCompleted
                            ? "0 0 0 8px #10b98120, 0 2px 8px rgba(0,0,0,0.05)"
                            : "0 2px 4px rgba(0,0,0,0.05)",
                    transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                    transform: isActive ? "scale(1.1)" : "scale(1)",
                    animation: isActive
                        ? "pulseIcon 2s ease-in-out infinite"
                        : "none",
                    "@keyframes pulseIcon": {
                        "0%, 100%": { transform: "scale(1.1)" },
                        "50%": { transform: "scale(1.15)" },
                    },
                }}
            >
                {config.icon}
                {isActive && (
                    <>
                        <Box
                            sx={{
                                position: "absolute",
                                width: "100%",
                                height: "100%",
                                borderRadius: "50%",
                                border: `2px solid ${config.color}`,
                                animation: "ripple 2s ease-out infinite",
                                "@keyframes ripple": {
                                    "0%": {
                                        transform: "scale(1)",
                                        opacity: 0.8,
                                    },
                                    "100%": {
                                        transform: "scale(2)",
                                        opacity: 0,
                                    },
                                },
                            }}
                        />
                        <Box
                            sx={{
                                position: "absolute",
                                width: "100%",
                                height: "100%",
                                borderRadius: "50%",
                                border: `2px solid ${config.color}`,
                                animation: "ripple 2s ease-out infinite 0.5s",
                            }}
                        />
                    </>
                )}
            </Box>

            {/* Content Card */}
            <Box
                sx={{
                    flex: 1,
                    backgroundColor: isActive ? "#ffffff" : "#fafafa",
                    borderRadius: 3,
                    padding: 2.5,
                    border: isActive
                        ? `2px solid ${config.color}`
                        : isCompleted
                            ? "2px solid #10b981"
                            : "2px solid #e5e7eb",
                    boxShadow: isActive
                        ? `0 4px 16px ${config.color}30, 0 2px 8px rgba(0,0,0,0.1)`
                        : isCompleted
                            ? "0 2px 8px rgba(0,0,0,0.08)"
                            : "0 1px 3px rgba(0,0,0,0.05)",
                    transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                    transform: isActive ? "translateX(4px)" : "translateX(0)",
                    position: "relative",
                    overflow: "hidden",
                    "&::before": isActive
                        ? {
                              content: '""',
                              position: "absolute",
                              top: 0,
                              left: 0,
                              right: 0,
                              height: 4,
                              background: `linear-gradient(90deg, ${config.color}, ${config.color}88)`,
                              animation: "shimmer 2s ease-in-out infinite",
                              "@keyframes shimmer": {
                                  "0%": { transform: "translateX(-100%)" },
                                  "100%": { transform: "translateX(100%)" },
                              },
                          }
                        : {},
                }}
            >
                <Typography
                    variant="h6"
                    fontWeight={600}
                    sx={{
                        color: isActive
                            ? config.color
                            : isCompleted
                                ? "#10b981"
                                : "#6b7280",
                        mb: 0.5,
                        transition: "color 0.3s ease",
                    }}
                >
                    {labelFor(stage)}
                </Typography>
                <Typography
                    variant="body2"
                    sx={{
                        color: "#6b7280",
                        fontSize: "0.85rem",
                    }}
                >
                    {getStageDescription(stage, isActive, rejectionReason)}
                </Typography>
                {isActive && (
                    <Box
                        sx={{
                            mt: 1.5,
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                        }}
                    >
                        <Box
                            sx={{
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                bgcolor: config.color,
                                animation: "blink 1.5s ease-in-out infinite",
                                "@keyframes blink": {
                                    "0%, 100%": { opacity: 1 },
                                    "50%": { opacity: 0.3 },
                                },
                            }}
                        />
                        <Typography variant="caption" color="text.secondary">
                            In progress...
                        </Typography>
                    </Box>
                )}
            </Box>
        </Box>
    );
}

function getStageDescription(stage: string, isActive: boolean, rejectionReason?: string): string {
    if (!isActive) {
        switch (stage) {
            case "NEW":
                return "Your order is waiting to be confirmed";
            case "ACCEPTED":
                return "Restaurant has accepted your order";
            case "IN_DELIVERY":
                return "Your order is on its way";
            case "DELIVERED":
                return "Order has been delivered";
            case "REJECTED":
                return "Unfortunately, your order was rejected";
            default:
                return "";
        }
    }
    switch (stage) {
        case "NEW":
            return "Waiting for restaurant confirmation...";
        case "ACCEPTED":
            return "Kitchen is preparing your order";
        case "IN_DELIVERY":
            return "Your order is being delivered to you";
        case "DELIVERED":
            return "Your order has been successfully delivered!";
        case "REJECTED":
            return rejectionReason || "Contact the restaurant for details";
        default:
            return "";
    }
}

/* ---------------------- Labels ---------------------- */
function labelFor(s: string) {
    switch (s) {
        case "NEW":
            return "Waiting Confirmation";
        case "ACCEPTED":
            return "Accepted";
        case "IN_DELIVERY":
            return "In Delivery";
        case "DELIVERED":
            return "Delivered";
        case "REJECTED":
            return "Rejected";
        default:
            return s;
    }
}
