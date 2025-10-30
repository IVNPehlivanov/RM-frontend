import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles/main.scss";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import KeycloakProvider from "./auth/keycloakProvider.tsx";

import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";

// ✅ Create your custom MUI theme (colors, fonts, etc.)
const theme = createTheme({
    palette: {
        primary: { main: "#16a34a" }, // your green accent
        secondary: { main: "#60a5fa" },
        background: {
            default: "#edf3ff",
        },
    },
    typography: {
        fontFamily: '"Inter", sans-serif',
        h1: { fontWeight: 700 },
        h2: { fontWeight: 600 },
        button: { textTransform: "none", fontWeight: 500 },
    },
});

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById("root")!).render(
    <KeycloakProvider>
        <BrowserRouter>
            <QueryClientProvider client={queryClient}>
                <ThemeProvider theme={theme}>
                    {/* Applies Material UI global resets */}
                    <CssBaseline />
                    <App />
                </ThemeProvider>
            </QueryClientProvider>
        </BrowserRouter>
    </KeycloakProvider>
);
