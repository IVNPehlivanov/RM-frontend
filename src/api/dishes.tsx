import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { http } from "./http";

export interface DishResponse {
    dishId: string;
    name: string;
    description: string;
    price: number;
    pictureUrl: string;
    tags: string[];
    type: string;
    dishState: string;
    stockStatus: string;
}

export interface DraftResponse {
    draftId?: string; // some backends may return `id`
    id?: string;
    name: string;
    description: string;
    price: number;
    pictureUrl: string;
    tags: string[];
    type: string;
}

export function useDishes(restaurantId: string) {
    return useQuery<DishResponse[]>({
        queryKey: ["dishes", restaurantId],
        queryFn: async () => {
            const { data } = await http.get(`/api/restaurant/${restaurantId}/dishes`);
            return data;
        },
        enabled: !!restaurantId, // Only fetch when we have an ID
    });
}

// Customer-facing: public/read-only dishes for a restaurant
export function usePublicRestaurantDishes(restaurantId: string) {
    return useQuery<DishResponse[]>({
        queryKey: ["public-dishes", restaurantId],
        queryFn: async () => {
            try {
                const { data } = await http.get(`/api/public/restaurants/${restaurantId}/dishes`);
                return data;
            } catch {
                const { data } = await http.get(`/api/restaurants/${restaurantId}/dishes`);
                return data;
            }
        },
        enabled: !!restaurantId,
    });
}

export function useDrafts(restaurantId: string) {
    return useQuery<DraftResponse[]>({
        queryKey: ["drafts", restaurantId],
        queryFn: async () => {
            const { data } = await http.get(`/api/restaurant/${restaurantId}/menu/draft/more`);
            return data;
        },
        enabled: !!restaurantId,
    });
}

export function useUpdateStockStatus(restaurantId: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (args: { dishId: string; stockStatus: "IN_STOCK" | "OUT_OF_STOCK" }) => {
            const { data } = await http.patch(`/api/menu/dish/stock`, {
                restaurantId,
                dishId: args.dishId,
                stockStatus: args.stockStatus,
            });
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dishes", restaurantId] }),
    });
}

export function useUpdateDishState(restaurantId: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (args: { dishId: string; state: "PUBLISHED" | "UNPUBLISHED" }) => {
            const { data } = await http.patch(`/api/menu/dish/state`, {
                restaurantId,
                dishId: args.dishId,
                state: args.state,
            });
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dishes", restaurantId] }),
    });
}

export async function createDraft(
    restaurantId: string,
    draft: {
        name: string;
        description: string;
        price: number;
        pictureUrl: string;
        tags: string[];
        type: string;
    }
) {
    const { data } = await http.post(`/api/restaurant/${restaurantId}/menu/draft`, draft);
    return data;
}

export function usePublishDraft(restaurantId: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (args: { draftId: string; stockStatus: "IN_STOCK" | "OUT_OF_STOCK" }) => {
            const { data } = await http.post(`/api/restaurant/${restaurantId}/menu/draft/live`, {
                restaurantId,
                draftId: args.draftId,
                stockStatus: args.stockStatus,
            });
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["drafts", restaurantId] });
            queryClient.invalidateQueries({ queryKey: ["dishes", restaurantId] });
        },
    });
}

export function useUpdateDraft(restaurantId: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (args: {
            draftId: string;
            name?: string;
            description?: string;
            price?: number;
            pictureUrl?: string;
            tags?: string[];
            type?: string;
        }) => {
            // Build body with only defined fields so backend doesn't overwrite with null/empty
            const body: Record<string, unknown> = {
                restaurantId,
                draftId: args.draftId,
            };
            if (args.name !== undefined) body.name = args.name;
            if (args.description !== undefined) body.description = args.description;
            if (args.price !== undefined) body.price = args.price;
            if (args.pictureUrl !== undefined) body.pictureUrl = args.pictureUrl;
            if (args.tags !== undefined) body.tags = args.tags;
            if (args.type !== undefined) body.type = args.type;

            const { data } = await http.patch(`/api/restaurant/${restaurantId}/menu/draft/${args.draftId}`, body);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["drafts", restaurantId] }),
    });
}

export function useCopyDishToDraft(restaurantId: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (args: { dishId: string }) => {
            // Some backends expect dishId in the path segment; include in body as per spec
            const { data } = await http.post(`/api/restaurant/${restaurantId}/menu/draft/${args.dishId}/draft`, {
                restaurantId,
                dishId: args.dishId,
            });
            return data as DraftResponse;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["drafts", restaurantId] });
        },
    });
}

export async function publishAllDrafts(restaurantId: string) {
    const { data } = await http.post(`/api/restaurant/${restaurantId}/drafts/publish-all`);
    return data;
}
