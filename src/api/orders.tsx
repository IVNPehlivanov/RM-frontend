import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { http } from "./http";

export interface OrderItemResponse {
    dishId?: string;
    name?: string;
    quantity?: number;
    price?: number; // unit price (if provided)
    unitPrice?: number; // alternative naming
    amount?: number; // sometimes used for line subtotal
}

export interface OrderResponse {
    orderId: string;
    status?: string; // e.g. NEW, ACCEPTED, REJECTED, READY
    createdAt?: string;
    customerName?: string;
    customerEmail?: string;
    items?: OrderItemResponse[];
    totalAmount?: number;
}

export function useOrders(restaurantId: string) {
    return useQuery<OrderResponse[]>({
        queryKey: ["orders", restaurantId],
        queryFn: async () => {
            const { data } = await http.get(`/api/restaurant/orders/${restaurantId}`);
            return data;
        },
        enabled: !!restaurantId,
        refetchInterval: 10_000,
    });
}

export interface OrderStatusResponse {
    orderId: string;
    status: string;
    lastUpdated?: string;
    reason?: string; // Rejection reason if status is REJECTED
}

export function usePublicOrderStatus(orderId: string) {
    return useQuery<OrderStatusResponse>({
        queryKey: ["public-order-status", orderId],
        queryFn: async () => {
            const { data } = await http.get(`/api/public/orders/${orderId}/status`, { withCredentials: true });
            return data;
        },
        refetchInterval: 4000,
        enabled: !!orderId,
    });
}

export function useAcceptOrder() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (orderId: string) => {
            const { data } = await http.patch(`/api/restaurant/orders/${orderId}/accept`);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["orders"] }),
    });
}

export function useRejectOrder() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (args: { orderId: string; reason: string }) => {
            const { data } = await http.patch(`/api/restaurant/orders/${args.orderId}/reject`, { reason: args.reason });
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["orders"] }),
    });
}

export function useMarkReady() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (orderId: string) => {
            const { data } = await http.patch(`/api/restaurant/orders/${orderId}/ready`);
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["orders"] }),
    });
}


