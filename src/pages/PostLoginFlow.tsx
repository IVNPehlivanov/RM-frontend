import { usePostLoginFlow } from "../hooks/usePostLoginFlow";

export default function PostLoginHandler() {
    // The hook handles navigation internally; this screen is just a spinner
    usePostLoginFlow();
    return <p>Loading your account...</p>;
}
