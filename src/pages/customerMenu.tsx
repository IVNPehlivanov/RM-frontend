import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
    Box,
    Container,
    Grid,
    Card,
    CardMedia,
    CardContent,
    CardActions,
    Typography,
    Button,
    Fab,
    Badge,
    Drawer,
    Divider,
    Stack,
    CircularProgress,
    IconButton,
} from "@mui/material";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import DeleteIcon from "@mui/icons-material/Delete";
import Navbar from "../components/navbar";
import keycloak from "../auth/keycloak";
import { usePublicRestaurantDishes } from "../hooks/usePublicRestaurantDishes";
import { useAddToBasket, useBasket, useRemoveFromBasket } from "../api/basket";

export default function CustomerMenuRoute() {
    const { restaurantId } = useParams<{ restaurantId: string }>();
    if (!restaurantId) return <Typography>Invalid restaurant</Typography>;

    const token = keycloak.token ?? "";
    const { data: dishes, isLoading, isError } = usePublicRestaurantDishes(
        restaurantId,
        token
    );
    const add = useAddToBasket();
    const remove = useRemoveFromBasket();
    const { data: basket } = useBasket();
    
    const basketId = basket?.basketId || basket?.id;

    const [open, setOpen] = useState(false);
    const [selectedTag, setSelectedTag] = useState<string>("ALL");
    const [selectedTypes, setSelectedTypes] = useState<Set<string>>(new Set());
    const [sort, setSort] = useState<string>("price_asc");
    const [visible, setVisible] = useState<number>(10);

    const allTags = useMemo(() => {
        const set = new Set<string>();
        (dishes ?? []).forEach((d) => (d.tags || []).forEach((t: string) => set.add(t)));
        return Array.from(set).sort();
    }, [dishes]);

    const filteredDishes = useMemo(() => {
        if (!dishes) return [] as typeof dishes;
        let list = dishes;
        if (selectedTag !== "ALL") {
            list = list.filter((d) => Array.isArray(d.tags) && d.tags.includes(selectedTag));
        }
        if (selectedTypes.size > 0) {
            list = list.filter((d) => selectedTypes.has(String(d.type)));
        }
        const sorted = [...list].sort((a, b) => {
            switch (sort) {
                case "price_asc":
                    return (a.price ?? 0) - (b.price ?? 0);
                case "price_desc":
                    return (b.price ?? 0) - (a.price ?? 0);
                case "name_asc":
                    return String(a.name).localeCompare(String(b.name));
                default:
                    return 0;
            }
        });
        return sorted;
    }, [dishes, selectedTag, selectedTypes, sort]);

    const basketCount =
        basket?.items?.reduce((s, i) => s + (i.quantity ?? 0), 0) ?? 0;
    const total =
        basket?.items?.reduce(
            (s, i) => s + (i.price ?? 0) * (i.quantity ?? 0),
            0
        ) ?? 0;

    const unavailableDishIds = new Set<string>();
    if (basket?.items && dishes) {
        const availableIds = new Set((dishes ?? []).map((d) => d.dishId));
        for (const it of basket.items) {
            if (it.dishId && !availableIds.has(it.dishId)) {
                unavailableDishIds.add(it.dishId);
            }
        }
    }
    const hasUnavailable = unavailableDishIds.size > 0;

    return (
        <>
            <Navbar />

            <Container sx={{ mt: 6, mb: 8 }}>
                <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    mb={2}
                >
                    <Box>
                        <Typography variant="h4" fontWeight={600}>
                            Menu
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Add dishes to your basket
                        </Typography>
                    </Box>
                    <Fab
                        color="primary"
                        aria-label="basket"
                        onClick={() => setOpen(true)}
                    >
                        <Badge badgeContent={basketCount} color="secondary">
                            <ShoppingCartIcon />
                        </Badge>
                    </Fab>
                </Stack>

                {isLoading && (
                    <Box textAlign="center" mt={6}>
                        <CircularProgress />
                    </Box>
                )}

                {isError && (
                    <Typography color="error" align="center" mt={4}>
                        Failed to load menu
                    </Typography>
                )}

                {!isLoading && !isError && filteredDishes && filteredDishes.length === 0 && (
                    <Typography align="center" color="text.secondary" mt={4}>
                        No dishes available.
                    </Typography>
                )}

                {!isLoading && !isError && filteredDishes && (
                    <Typography variant="body2" color="text.secondary" mb={2}>
                        Found {filteredDishes.length} item(s){selectedTag !== "ALL" ? ` in ${selectedTag}` : ""}
                    </Typography>
                )}

                {allTags.length > 0 && (
                    <Stack direction="row" spacing={1} flexWrap="wrap" mb={2}>
                        <Button
                            size="small"
                            variant={selectedTag === "ALL" ? "contained" : "outlined"}
                            onClick={() => setSelectedTag("ALL")}
                        >
                            All
                        </Button>
                        {allTags.map((t) => (
                            <Button
                                key={t}
                                size="small"
                                variant={selectedTag === t ? "contained" : "outlined"}
                                onClick={() => setSelectedTag(t)}
                            >
                                {t}
                            </Button>
                        ))}
                        <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />
                        {["STARTER", "MAIN", "DESSERT", "DRINK"].map((t) => (
                            <Button
                                key={t}
                                size="small"
                                variant={selectedTypes.has(t) ? "contained" : "outlined"}
                                onClick={() => {
                                    const next = new Set(selectedTypes);
                                    if (next.has(t)) next.delete(t); else next.add(t);
                                    setSelectedTypes(next);
                                }}
                            >
                                {t}
                            </Button>
                        ))}
                        <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />
                        <Button size="small" variant="outlined" onClick={() => setSort(sort === "price_asc" ? "price_desc" : sort === "price_desc" ? "name_asc" : "price_asc")}>Sort: {sort === "price_asc" ? "Price ↑" : sort === "price_desc" ? "Price ↓" : "Name A→Z"}</Button>
                    </Stack>
                )}

                <Box sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: '1fr',
                        sm: 'repeat(2, 1fr)',
                        md: 'repeat(3, 1fr)',
                        lg: 'repeat(4, 1fr)'
                    },
                    gap: 3,
                }}>
                    {filteredDishes?.slice(0, visible).map((d) => (
                        <Card
                            key={d.dishId}
                            sx={{
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                borderRadius: 3,
                                boxShadow: 3,
                                transition: 'transform 0.2s ease',
                                '&:hover': { transform: 'translateY(-4px)', boxShadow: 6 },
                            }}
                        >
                            <CardMedia
                                component="img"
                                height="180"
                                image={d.pictureUrl || 'https://placehold.co/600x400?text=Dish'}
                                alt={d.name}
                            />
                            <CardContent sx={{ flexGrow: 1 }}>
                                <Typography variant="h6" noWrap>
                                    {d.name}
                                </Typography>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{ minHeight: 40, overflow: 'hidden' }}
                                >
                                    {d.description}
                                </Typography>
                                <Divider sx={{ my: 1 }} />
                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                    <Typography fontWeight={600}>€{(d.price ?? 0).toFixed(2)}</Typography>
                                    <Typography variant="body2" color="text.secondary" noWrap>
                                        {Array.isArray(d.tags) ? d.tags.join(', ') : ''}
                                    </Typography>
                                </Stack>
                            </CardContent>
                            <CardActions sx={{ px: 2, pb: 2 }}>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    fullWidth
                                    onClick={() => add.mutate({ dishId: d.dishId, quantity: 1 })}
                                >
                                    Add to Basket
                                </Button>
                            </CardActions>
                        </Card>
                    ))}
                </Box>

                {filteredDishes && filteredDishes.length > visible && (
                    <Box textAlign="center" mt={2}>
                        <Button variant="outlined" onClick={() => setVisible((v) => v + 10)}>Show more</Button>
                    </Box>
                )}
            </Container>

            <Drawer
                anchor="right"
                open={open}
                onClose={() => setOpen(false)}
                PaperProps={{
                    sx: { width: 360, borderTopLeftRadius: 12, borderBottomLeftRadius: 12 },
                }}
            >
                <Box sx={{ p: 3, height: "100%", display: "flex", flexDirection: "column" }}>
                    <Typography variant="h6" gutterBottom>
                        Your Basket
                    </Typography>

                    <Divider sx={{ mb: 2 }} />

                    <Box sx={{ flexGrow: 1, overflowY: "auto" }}>
                        {(basket?.items ?? []).map((it, idx) => (
                            <Stack
                                key={idx}
                                direction="row"
                                justifyContent="space-between"
                                alignItems="center"
                                sx={{ mb: 2, p: 1.5, bgcolor: "rgba(0,0,0,0.02)", borderRadius: 2 }}
                            >
                                <Box>
                                    <Typography variant="body2" fontWeight={500}>
                                        {it.quantity} × {it.name ?? it.dishId}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {typeof it.price === "number"
                                            ? `€${(it.price * it.quantity).toFixed(2)}`
                                            : ""}
                                    </Typography>
                                </Box>
                                <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => {
                                        if (basketId && it.dishId) {
                                            remove.mutate({ basketId, dishId: it.dishId });
                                        }
                                    }}
                                    disabled={remove.isPending || !basketId}
                                    sx={{ ml: 1 }}
                                >
                                    <DeleteIcon fontSize="small" />
                                </IconButton>
                            </Stack>
                        ))}

                        {(!basket?.items || basket.items.length === 0) && (
                            <Typography
                                color="text.secondary"
                                align="center"
                                sx={{ mt: 4 }}
                            >
                                Your basket is empty.
                            </Typography>
                        )}
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={1}
                    >
                        <Typography variant="subtitle1" fontWeight={600}>
                            Total
                        </Typography>
                        <Typography variant="subtitle1" fontWeight={600}>
                            €{total.toFixed(2)}
                        </Typography>
                    </Stack>

                    {hasUnavailable && (
                        <Typography color="error" variant="body2" sx={{ mb: 1 }}>
                            Some items are no longer available. Please remove them to proceed.
                        </Typography>
                    )}

                    <Button
                        variant="contained"
                        color="success"
                        fullWidth
                        href={hasUnavailable ? undefined : "/checkout"}
                        disabled={hasUnavailable}
                    >
                        Checkout
                    </Button>
                </Box>
            </Drawer>
        </>
    );
}
