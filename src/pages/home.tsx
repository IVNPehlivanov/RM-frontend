import Navbar from "../components/navbar";
import { useNavigate } from "react-router-dom";
import keycloak from "../auth/keycloak";
import {
    Container,
    Paper,
    Typography,
    Stack,
    Button,
    Box,
} from "@mui/material";

export default function Home() {
    const navigate = useNavigate();

    const handleOwnerClick = () => {
        if (keycloak.authenticated) navigate("/post-login");
        else keycloak.login();
    };

    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                flexDirection: "column",
                background:
                    "linear-gradient(180deg, #edf3ff 0%, #eaf7f2 100%), radial-gradient(circle at 20% 20%, rgba(86,160,255,0.1) 0%, transparent 45%)",
            }}
        >
            <Navbar />

            <Container
                sx={{
                    flexGrow: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mt: 8,
                }}
            >
                <Paper
                    elevation={6}
                    sx={{
                        p: 4,
                        borderRadius: 4,
                        maxWidth: 420,
                        width: "100%",
                        textAlign: "center",
                    }}
                >
                    <Typography variant="h5" fontWeight={600} mb={2}>
                        Continue as
                    </Typography>

                    <Stack spacing={2}>
                        <Button
                            fullWidth
                            variant="contained"
                            color="primary"
                            size="large"
                            onClick={() => navigate("/explore")}
                        >
                            Customer
                        </Button>

                        <Button
                            fullWidth
                            variant="outlined"
                            color="primary"
                            size="large"
                            onClick={handleOwnerClick}
                        >
                            Owner
                        </Button>

                        <ResumeLastOrderButton />
                    </Stack>
                </Paper>
            </Container>

            <Typography
                variant="body2"
                align="center"
                color="text.secondary"
                sx={{ pb: 2 }}
            >
                © {new Date().getFullYear()} Keep Dishes Going. All rights reserved.
            </Typography>
        </Box>
    );
}

function ResumeLastOrderButton() {
    const navigate = useNavigate();
    let last: string | null = null;
    try {
        last = localStorage.getItem("kdg:lastOrderId");
    } catch {}
    if (!last) return null;
    return (
        <Button
            fullWidth
            variant="text"
            color="secondary"
            size="large"
            onClick={() => navigate(`/track/${last}`)}
        >
            Resume Tracking Order
        </Button>
    );
}
