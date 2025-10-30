import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { http } from "./http";

export interface BasketItemResponse {
    dishId: string;
    name?: string;
    quantity: number;
    price?: number;
}

export interface BasketResponse {
    basketId?: string;
    id?: string;
    items: BasketItemResponse[];
}

export function useBasket() {
    return useQuery<BasketResponse>({
        queryKey: ["basket"],
        queryFn: async () => {
            const { data } = await http.get("/api/public/basket");
            return data;
        },
        refetchInterval: 5_000,
    });
}

export function useAddToBasket() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (args: { dishId: string; quantity: number }) => {
            const { data } = await http.post("/api/public/basket/items", args);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["basket"] }),
    });
}

export function useRemoveFromBasket() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (args: { basketId: string; dishId: string }) => {
            await http.delete(`/api/public/basket/${args.basketId}/items/${args.dishId}`);
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["basket"] }),
    });
}


