import keycloak from "../auth/keycloak";
import { AppBar, Toolbar, Typography, Button, Box } from "@mui/material";

export default function Navbar() {
    const handleLogin = () => keycloak.login();
    const handleLogout = () =>
        keycloak.logout({ redirectUri: window.location.origin });

    return (
        <AppBar position="static" color="transparent" elevation={0}>
            <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="h6" color="primary">
                    Takeaway 🍽️
                </Typography>
                <Box>
                    {!keycloak.authenticated ? (
                        <Button variant="contained" color="primary" onClick={handleLogin}>
                            Login
                        </Button>
                    ) : (
                        <Button variant="outlined" color="primary" onClick={handleLogout}>
                            Logout
                        </Button>
                    )}
                </Box>
            </Toolbar>
        </AppBar>
    );
}
