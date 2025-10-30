import { useQuery } from "@tanstack/react-query";

export interface RestaurantProjection {
    restaurantId?: string; // backend may use restaurantId
    id?: string; // or id
    name: string;
    pictureUrls?: string[];
    cuisineType?: string;
    address?: {
        street?: string;
        number?: string;
        postalCode?: string;
        city?: string;
    };
}

export function usePublicRestaurants() {
    return useQuery<RestaurantProjection[]>({
        queryKey: ["public-restaurants"],
        queryFn: async () => {
            const res = await fetch("http://localhost:8080/api/public/restaurants", {
                headers: { "Content-Type": "application/json" },
            });
            if (!res.ok) throw new Error("Failed to fetch restaurants");
            return res.json();
        },
    });
}


