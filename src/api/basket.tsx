import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export interface BasketItemResponse {
    dishId: string;
    name?: string;
    quantity: number;
    price?: number;
}

export interface BasketResponse {
    items: BasketItemResponse[];
}

export function useBasket() {
    return useQuery<BasketResponse>({
        queryKey: ["basket"],
        queryFn: async () => {
            const res = await fetch("http://localhost:8080/api/public/basket", {
                headers: { Accept: "application/json" },
                credentials: "include",
            });
            if (!res.ok) throw new Error("Failed to load basket");
            return res.json();
        },
        refetchInterval: 5_000,
    });
}

export function useAddToBasket() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (args: { dishId: string; quantity: number }) => {
            const res = await fetch("http://localhost:8080/api/public/basket/items", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(args),
            });
            if (!res.ok) throw new Error("Failed to add to basket");
            return res.text();
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["basket"] }),
    });
}


