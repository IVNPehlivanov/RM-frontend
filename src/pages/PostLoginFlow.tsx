import { usePostLoginFlow } from "../hooks/usePostLoginFlow";

export default function PostLoginHandler() {
    usePostLoginFlow();
    return <p>Loading your account...</p>;
}
