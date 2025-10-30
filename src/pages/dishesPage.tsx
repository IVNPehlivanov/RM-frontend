import { useState } from "react";
import { useDishes } from "../hooks/useDishes";
import { useDrafts } from "../hooks/useDrafts";
import { useUpdateDishState } from "../hooks/useUpdateDishState";
import { useUpdateStockStatus } from "../hooks/useUpdateStockStatus";
import { usePublishDraft } from "../hooks/usePublishDraft";
import { useUpdateDraft } from "../hooks/useUpdateDraft";
import { useCopyDishToDraft } from "../hooks/useCopyDishToDraft";
import { useCreateDraft, publishAllDrafts } from "../api/dishes";
import { useQueryClient } from "@tanstack/react-query";
import { uploadImage } from "../api/files";
import {
    Box,
    Container,
    Typography,
    Tabs,
    Tab,
    Card,
    CardMedia,
    CardContent,
    CardActions,
    Button,
    Chip,
    Stack,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    CircularProgress,
    Divider,
} from "@mui/material";

interface Props {
    restaurantId: string;
}

export default function DishesPage({ restaurantId }: Props) {
    const { data: dishes, isLoading, isError } = useDishes(restaurantId);
    const { data: drafts } = useDrafts(restaurantId);
    const updateStock = useUpdateStockStatus(restaurantId);
    const updateState = useUpdateDishState(restaurantId);
    const publishDraft = usePublishDraft(restaurantId);
    const updateDraft = useUpdateDraft(restaurantId);
    const copyToDraft = useCopyDishToDraft(restaurantId);
    const createDraft = useCreateDraft(restaurantId);

    const [view, setView] = useState<"live" | "drafts">("live");
    const [showForm, setShowForm] = useState(false);
    const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
    const [limitErrorOpen, setLimitErrorOpen] = useState(false);
    const queryClient = useQueryClient();
    const [formValues, setFormValues] = useState({
        name: "",
        description: "",
        price: "",
        pictureUrl: "",
        tags: "",
        type: "MAIN",
    });

    if (isLoading)
        return (
            <Box textAlign="center" mt={6}>
                <CircularProgress />
            </Box>
        );

    if (isError)
        return (
            <Typography align="center" color="error" mt={4}>
                Failed to load dishes 😢
            </Typography>
        );

    const handleCreateDraft = async () => {
        createDraft.mutate(
            {
                name: formValues.name,
                description: formValues.description,
                price: Number(formValues.price),
                pictureUrl: formValues.pictureUrl,
                tags: formValues.tags
                    .split(",")
                    .map((t: string) => t.trim())
                    .filter(Boolean),
                type: formValues.type,
            },
            {
                onSuccess: () => {
                    setShowForm(false);
                    setFormValues({
                        name: "",
                        description: "",
                        price: "",
                        pictureUrl: "",
                        tags: "",
                        type: "MAIN",
                    });
                },
                onError: () => {
                    alert("Failed to create draft. Please try again.");
                },
            }
        );
    };

    const handleEditDraft = async (id: string, vals: any) => {
        updateDraft.mutate({ draftId: id, ...vals });
        setEditingDraftId(null);
    };

    const list = view === "live" ? dishes ?? [] : drafts ?? [];
    const publishedCount = (dishes ?? []).filter((d: any) => d.dishState === "PUBLISHED").length;

    return (
        <>
        <Container sx={{ mt: 4, mb: 8 }}>
            <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                mb={3}
            >
                <Typography variant="h4" fontWeight={600}>
                    {view === "live" ? "Menu" : "Drafts"}
                </Typography>
                <Stack direction="row" spacing={1}>
                    {view === "drafts" && (
                        <Button
                            variant="outlined"
                            color="success"
                            onClick={async () => {
                                const draftsCount = (drafts ?? []).length;
                                if (publishedCount + draftsCount > 10) {
                                    setLimitErrorOpen(true);
                                    return;
                                }
                                try {
                                    await publishAllDrafts(restaurantId);
                                    await Promise.all([
                                        queryClient.invalidateQueries({ queryKey: ["dishes", restaurantId] }),
                                        queryClient.invalidateQueries({ queryKey: ["drafts", restaurantId] }),
                                    ]);
                                } catch (e) {
                                    console.error(e);
                                }
                            }}
                        >
                            Publish All Drafts
                        </Button>
                    )}
                    <Button variant="contained" onClick={() => setShowForm(true)}>
                        Create Draft
                    </Button>
                </Stack>
            </Stack>

            <Tabs
                value={view}
                onChange={(_, v) => setView(v)}
                textColor="primary"
                indicatorColor="primary"
                sx={{ mb: 3 }}
            >
                <Tab label="Live" value="live" />
                <Tab label="Drafts" value="drafts" />
            </Tabs>

            <Box sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)" },
                gap: 3,
            }}>
                {list.map((item: any) => {
                    const id = item.dishId ?? item.draftId ?? item.id;
                    const isDraft = view === "drafts";
                    return (
                        <Box key={id}>
                            <Card
                                sx={{
                                    borderRadius: 3,
                                    boxShadow: 3,
                                    transition: "transform 0.2s ease",
                                    "&:hover": { transform: "translateY(-4px)", boxShadow: 6 },
                                }}
                            >
                                <CardMedia
                                    component="img"
                                    height="160"
                                    image={
                                        item.pictureUrl ||
                                        "https://placehold.co/600x400?text=Dish"
                                    }
                                    alt={item.name}
                                />
                                <CardContent>
                                    <Stack
                                        direction="row"
                                        justifyContent="space-between"
                                        alignItems="center"
                                    >
                                        <Typography variant="h6" noWrap>
                                            {item.name}
                                        </Typography>
                                        <Chip
                                            label={
                                                isDraft
                                                    ? "Draft"
                                                    : item.dishState === "PUBLISHED"
                                                        ? "Published"
                                                        : "Unpublished"
                                            }
                                            color={
                                                isDraft
                                                    ? "default"
                                                    : item.dishState === "PUBLISHED"
                                                        ? "success"
                                                        : "warning"
                                            }
                                            size="small"
                                        />
                                    </Stack>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        mt={0.5}
                                        sx={{ height: 40, overflow: "hidden" }}
                                    >
                                        {item.description}
                                    </Typography>

                                    <Divider sx={{ my: 1 }} />

                                    <Stack
                                        direction="row"
                                        justifyContent="space-between"
                                        alignItems="center"
                                    >
                                        <Typography fontWeight={600}>
                                            €{item.price.toFixed(2)}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" noWrap>
                                            {item.tags.join(", ")}
                                        </Typography>
                                    </Stack>
                                </CardContent>

                                <CardActions sx={{ px: 2, pb: 2 }}>
                                    {isDraft ? (
                                        <>
                                            <Button
                                                variant="outlined"
                                                color="primary"
                                                onClick={() =>
                                                    setEditingDraftId(
                                                        editingDraftId === id ? null : id
                                                    )
                                                }
                                            >
                                                {editingDraftId === id ? "Close" : "Edit"}
                                            </Button>
                                            <Button
                                                variant="contained"
                                                color="success"
                                                onClick={() => {
                                                    if (publishedCount >= 10) {
                                                        setLimitErrorOpen(true);
                                                        return;
                                                    }
                                                    publishDraft.mutate({
                                                        draftId: id,
                                                        stockStatus: "IN_STOCK",
                                                    });
                                                }}
                                            >
                                                Publish
                                            </Button>
                                        </>
                                    ) : (
                                        <>
                                            <Button
                                                variant="outlined"
                                                onClick={async () => {
                                                    const created = await copyToDraft.mutateAsync({
                                                        dishId: id,
                                                    });
                                                    const newId =
                                                        (created as any).draftId ?? (created as any).id;
                                                    setView("drafts");
                                                    if (newId) setEditingDraftId(newId);
                                                }}
                                            >
                                                Edit
                                            </Button>
                                            <Button
                                                variant="outlined"
                                                onClick={() => {
                                                    const nextState = item.dishState === "PUBLISHED" ? "UNPUBLISHED" : "PUBLISHED";
                                                    if (nextState === "PUBLISHED" && publishedCount >= 10) {
                                                        setLimitErrorOpen(true);
                                                        return;
                                                    }
                                                    updateState.mutate({ dishId: id, state: nextState });
                                                }}
                                            >
                                                {item.dishState === "PUBLISHED"
                                                    ? "Unpublish"
                                                    : "Publish"}
                                            </Button>
                                            <Button
                                                variant="contained"
                                                color={
                                                    item.stockStatus === "IN_STOCK"
                                                        ? "warning"
                                                        : "success"
                                                }
                                                onClick={() =>
                                                    updateStock.mutate({
                                                        dishId: id,
                                                        stockStatus:
                                                            item.stockStatus === "IN_STOCK"
                                                                ? "OUT_OF_STOCK"
                                                                : "IN_STOCK",
                                                    })
                                                }
                                            >
                                                {item.stockStatus === "IN_STOCK"
                                                    ? "Set Out of Stock"
                                                    : "Set In Stock"}
                                            </Button>
                                        </>
                                    )}
                                </CardActions>

                                {editingDraftId === id && (
                                    <Box sx={{ px: 2, pb: 2 }}>
                                        <InlineDraftEditor
                                            initial={item}
                                            onSave={(vals) => handleEditDraft(id, vals)}
                                        />
                                    </Box>
                                )}
                            </Card>
                        </Box>
                    );
                })}
            </Box>

            {!list.length && (
                <Typography align="center" color="text.secondary" mt={4}>
                    No {view === "live" ? "dishes" : "drafts"} found.
                </Typography>
            )}

            <Dialog open={showForm} onClose={() => setShowForm(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Create New Draft</DialogTitle>
                <DialogContent sx={{ pt: 2 }}>
                    <Stack spacing={2} mt={1}>
                        <TextField
                            label="Name"
                            value={formValues.name}
                            onChange={(e) =>
                                setFormValues({ ...formValues, name: e.target.value })
                            }
                            fullWidth
                        />
                        <TextField
                            label="Price"
                            value={formValues.price}
                            onChange={(e) =>
                                setFormValues({ ...formValues, price: e.target.value })
                            }
                            fullWidth
                        />
                        <TextField
                            label="Picture URL"
                            value={formValues.pictureUrl}
                            onChange={(e) =>
                                setFormValues({ ...formValues, pictureUrl: e.target.value })
                            }
                            fullWidth
                        />
                        <Stack direction="row" spacing={1} alignItems="center">
                            <Button component="label" variant="outlined">
                                Upload Image
                                <input
                                    type="file"
                                    hidden
                                    accept="image/*"
                                    onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;
                                        const prev = formValues.pictureUrl;
                                        const preview = URL.createObjectURL(file);
                                        setFormValues({ ...formValues, pictureUrl: preview });
                                        try {
                                            const url = await uploadImage(file);
                                            setFormValues({ ...formValues, pictureUrl: url });
                                        } catch (err) {
                                            alert("Image upload failed. Please try again.");
                                            console.error(err);
                                            setFormValues({ ...formValues, pictureUrl: prev });
                                        }
                                    }}
                                />
                            </Button>
                            {formValues.pictureUrl && (
                                <img
                                    src={formValues.pictureUrl}
                                    alt="preview"
                                    style={{ width: 56, height: 40, objectFit: "cover", borderRadius: 6, border: "1px solid #e5e7eb" }}
                                />
                            )}
                        </Stack>
                        <Stack direction="row" spacing={1} flexWrap="wrap">
                            {["LACTOSE", "GLUTEN", "ZERO_SUGAR", "VEGAN", "LGBTQ_FRIENDLY"].map((t) => {
                                const selected = formValues.tags.split(",").map((s: string) => s.trim()).filter(Boolean).includes(t);
                                return (
                                    <Button
                                        key={t}
                                        size="small"
                                        variant={selected ? "contained" : "outlined"}
                                        onClick={() => {
                                            const current = new Set(
                                                formValues.tags
                                                    .split(",")
                                                    .map((s: string) => s.trim())
                                                    .filter(Boolean)
                                            );
                                            if (current.has(t)) current.delete(t); else current.add(t);
                                            setFormValues({ ...formValues, tags: Array.from(current).join(",") });
                                        }}
                                    >
                                        {t}
                                    </Button>
                                );
                            })}
                        </Stack>
                        <TextField
                            label="Description"
                            multiline
                            rows={3}
                            value={formValues.description}
                            onChange={(e) =>
                                setFormValues({ ...formValues, description: e.target.value })
                            }
                        />
                        <TextField
                            select
                            label="Type"
                            value={formValues.type}
                            onChange={(e) =>
                                setFormValues({ ...formValues, type: e.target.value })
                            }
                        >
                            <MenuItem value="MAIN">Main</MenuItem>
                            <MenuItem value="STARTER">Starter</MenuItem>
                            <MenuItem value="DESSERT">Dessert</MenuItem>
                            <MenuItem value="DRINK">Drink</MenuItem>
                        </TextField>
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setShowForm(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleCreateDraft}>
                        Create Draft
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
        
        <Dialog open={limitErrorOpen} onClose={() => setLimitErrorOpen(false)}>
            <DialogTitle>Publish limit reached</DialogTitle>
            <DialogContent>
                <Typography>You can have at most 10 published dishes at any time. Unpublish another dish before publishing a new one.</Typography>
            </DialogContent>
            <DialogActions>
                <Button onClick={() => setLimitErrorOpen(false)}>OK</Button>
            </DialogActions>
        </Dialog>
        </>
    );
}

function InlineDraftEditor({
                               initial,
                               onSave,
                           }: {
    initial: any;
    onSave: (vals: any) => void;
}) {
    const [vals, setVals] = useState({
        name: initial.name,
        description: initial.description,
        price: String(initial.price),
        pictureUrl: initial.pictureUrl,
        tags: initial.tags.join(", "),
        type: initial.type,
    });

    const buildPayload = () => {
        const payload: any = {};
        if (vals.name !== initial.name) payload.name = vals.name;
        if (vals.description !== initial.description)
            payload.description = vals.description;
        if (Number(vals.price) !== initial.price)
            payload.price = Number(vals.price);
        payload.pictureUrl = vals.pictureUrl;
        payload.tags = vals.tags.split(",").map((t: string) => t.trim()).filter(Boolean);
        payload.type = vals.type;
        return payload;
    };

    return (
        <Box
            component="form"
            onSubmit={(e) => {
                e.preventDefault();
                onSave(buildPayload());
            }}
            sx={{
                mt: 2,
                p: 2,
                borderRadius: 2,
                backgroundColor: "rgba(0,0,0,0.02)",
            }}
        >
            <Stack spacing={2}>
                <TextField
                    label="Name"
                    value={vals.name}
                    onChange={(e) => setVals({ ...vals, name: e.target.value })}
                    fullWidth
                />
                <TextField
                    label="Price"
                    value={vals.price}
                    onChange={(e) => setVals({ ...vals, price: e.target.value })}
                    fullWidth
                />
                <TextField
                    label="Picture URL"
                    value={vals.pictureUrl}
                    onChange={(e) => setVals({ ...vals, pictureUrl: e.target.value })}
                    fullWidth
                />
                <Stack direction="row" spacing={1} alignItems="center">
                    <Button component="label" variant="outlined">
                        Upload Image
                        <input
                            type="file"
                            hidden
                            accept="image/*"
                            onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const prev = vals.pictureUrl;
                                const preview = URL.createObjectURL(file);
                                setVals({ ...vals, pictureUrl: preview });
                                try {
                                    const url = await uploadImage(file);
                                    setVals({ ...vals, pictureUrl: url });
                                } catch (err) {
                                    alert("Image upload failed. Please try again.");
                                    console.error(err);
                                    setVals({ ...vals, pictureUrl: prev });
                                }
                            }}
                        />
                    </Button>
                    {vals.pictureUrl && (
                        <img
                            src={vals.pictureUrl}
                            alt="preview"
                            style={{ width: 56, height: 40, objectFit: "cover", borderRadius: 6, border: "1px solid #e5e7eb" }}
                        />
                    )}
                </Stack>
                <Stack direction="row" spacing={1} flexWrap="wrap">
                    {["LACTOSE", "GLUTEN", "ZERO_SUGAR", "VEGAN", "LGBTQ_FRIENDLY"].map((t) => {
                        const selected = vals.tags.split(",").map((s: string) => s.trim()).filter(Boolean).includes(t);
                        return (
                            <Button
                                key={t}
                                size="small"
                                variant={selected ? "contained" : "outlined"}
                                onClick={() => {
                                    const current = new Set(
                                        vals.tags
                                            .split(",")
                                        .map((s: string) => s.trim())
                                            .filter(Boolean)
                                    );
                                    if (current.has(t)) current.delete(t); else current.add(t);
                                    setVals({ ...vals, tags: Array.from(current).join(",") });
                                }}
                            >
                                {t}
                            </Button>
                        );
                    })}
                </Stack>
                <TextField
                    select
                    label="Type"
                    value={vals.type}
                    onChange={(e) => setVals({ ...vals, type: e.target.value })}
                    fullWidth
                >
                    <MenuItem value="MAIN">Main</MenuItem>
                    <MenuItem value="STARTER">Starter</MenuItem>
                    <MenuItem value="DESSERT">Dessert</MenuItem>
                    <MenuItem value="DRINK">Drink</MenuItem>
                </TextField>
                <TextField
                    label="Description"
                    multiline
                    rows={3}
                    value={vals.description}
                    onChange={(e) => setVals({ ...vals, description: e.target.value })}
                />
                <Button type="submit" variant="contained">
                    Save
                </Button>
            </Stack>
        </Box>
    );
}

