import { useNavigate } from "react-router-dom";
import { IoArrowBack } from "react-icons/io5";

export default function BackButton({ to }: { to?: string }) {
    const navigate = useNavigate();
    return (
        <button className="btn" onClick={() => (to ? navigate(to) : navigate(-1))} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <IoArrowBack /> Back
        </button>
    );
}


