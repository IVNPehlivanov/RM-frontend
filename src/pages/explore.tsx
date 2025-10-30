import Navbar from "../components/navbar";
import { useNavigate } from "react-router-dom";
import { usePublicRestaurants } from "../api/restaurants";
import {
    Container,
    Grid,
    Card,
    CardActionArea,
    CardMedia,
    CardContent,
    Typography,
    CircularProgress,
    Box,
    Paper,
} from "@mui/material";

export default function Explore() {
    const navigate = useNavigate();
    const { data: restaurants, isLoading, isError } = usePublicRestaurants();

    return (
        <>
            <Navbar />
            <Container sx={{ mt: 6, mb: 8 }}>
                <Typography
                    variant="h4"
                    fontWeight={600}
                    gutterBottom
                    textAlign="center"
                    color="primary"
                >
                    Explore Restaurants
                </Typography>

                {isLoading && (
                    <Box display="flex" justifyContent="center" mt={6}>
                        <CircularProgress />
                    </Box>
                )}

                {isError && (
                    <Typography color="error" align="center" mt={4}>
                        Failed to load restaurants.
                    </Typography>
                )}

                {!isLoading && !isError && (
                    <Box sx={{
                        display: 'grid',
                        gridTemplateColumns: {
                            xs: '1fr',
                            sm: 'repeat(2, 1fr)',
                            md: 'repeat(3, 1fr)',
                            lg: 'repeat(4, 1fr)'
                        },
                        gap: 3,
                        mt: 2,
                    }}>
                        {restaurants?.map((r: any) => {
                            const id = r.restaurantId ?? r.id;
                            const cover =
                                r.pictureUrls && r.pictureUrls.length
                                    ? r.pictureUrls[0]
                                    : "https://placehold.co/600x400?text=Restaurant";

                            return (
                                <Card key={id}
                                    sx={{
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        borderRadius: 3,
                                        boxShadow: 3,
                                        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                                        '&:hover': { transform: 'translateY(-4px)', boxShadow: 6 },
                                    }}
                                >
                                    <CardActionArea onClick={() => navigate(`/r/${id}/menu`)}>
                                        <CardMedia component="img" height="180" image={cover} alt={r.name} />
                                        <CardContent>
                                            <Typography variant="h6" fontWeight={600} gutterBottom noWrap>
                                                {r.name}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" noWrap>
                                                {r.cuisineType ? `${r.cuisineType} · ` : ""}
                                                {r.address?.city || ""}
                                            </Typography>
                                        </CardContent>
                                    </CardActionArea>
                                </Card>
                            );
                        })}
                    </Box>
                )}

                {!isLoading && !restaurants?.length && (
                    <Paper sx={{ p: 4, mt: 4, textAlign: "center" }}>
                        <Typography>No restaurants found.</Typography>
                    </Paper>
                )}
            </Container>
        </>
    );
}
