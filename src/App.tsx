import { Routes, Route, useParams } from "react-router-dom";
import Home from "./pages/home";
import CreateRestaurant from "./pages/createRestaurant";
import OwnerDashboard from "./pages/ownerDashboard";
import DishesPage from "./pages/dishesPage";
import PostLoginHandler from "./pages/PostLoginFlow.tsx";
import OrdersPage from "./pages/orders";
import Explore from "./pages/explore";
import CustomerMenuRoute from "./pages/customerMenu";
import CheckoutPage from "./pages/checkout";
import TrackOrderPage from "./pages/trackOrder";
import OrderConfirmationPage from "./pages/orderConfirmation";

export default function App() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/create-restaurant" element={<CreateRestaurant />} />
            <Route path="/dashboard" element={<OwnerDashboard />} />
            <Route path="/restaurant/:restaurantId/dishes" element={<RestaurantDishesRoute />} />
            <Route path="/orders" element={<OrdersPage />} />
            {/* Customer routes */}
            <Route path="/explore" element={<Explore />} />
            <Route path="/r/:restaurantId/menu" element={<CustomerMenuRoute />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/order-confirmation/:orderId" element={<OrderConfirmationPage />} />
            <Route path="/track/:orderId" element={<TrackOrderPage />} />

            {/* 👇 separate route for login redirect logic */}
            <Route path="/post-login" element={<PostLoginHandler />} />
        </Routes>
    );
}


// 👇 helper wrapper to extract param from URL
function RestaurantDishesRoute() {
    const { restaurantId } = useParams<{ restaurantId: string }>();
    if (!restaurantId) return <p>Invalid restaurant</p>;

    return <DishesPage restaurantId={restaurantId} />;
}
