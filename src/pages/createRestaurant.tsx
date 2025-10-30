import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import keycloak from "../auth/keycloak";
import "../styles/_createRestaurant.scss";
import Navbar from "../components/navbar.tsx";
import { uploadImage } from "../api/files";

export default function CreateRestaurant() {
    const navigate = useNavigate();

    // Form state
    const [form, setForm] = useState({
        ownerId: "",
        name: "",
        contactEmail: "",
        cuisineType: "",
        defaultPreparationTimeMinutes: 20,
        pictureUrls: [""],
        address: { street: "", number: "", postalCode: "", city: "" },
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [checkingOwner, setCheckingOwner] = useState(true);

    // 🧠 Step 1: Check if owner already has a restaurant
    useEffect(() => {
        async function checkOwner() {
            try {
                const res = await fetch("http://localhost:8080/api/owner/me", {
                    headers: { Authorization: `Bearer ${keycloak.token}` },
                });
                if (res.ok) {
                    const owner = await res.json();
                    if (owner.restaurantId) {
                        // ✅ Already has a restaurant — skip form entirely
                        navigate("/dashboard", { replace: true });
                        return;
                    }
                    setForm(prev => ({ ...prev, ownerId: owner.id }));
                } else {
                    console.warn("Owner not found or unauthorized");
                }
            } catch (err) {
                console.error("Error fetching owner:", err);
            } finally {
                setCheckingOwner(false);
            }
        }

        checkOwner();
    }, [navigate]);

    // 🧱 Step 2: Handle form changes
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        if (["street", "number", "postalCode", "city"].includes(name)) {
            setForm({ ...form, address: { ...form.address, [name]: value } });
        } else {
            setForm({ ...form, [name]: value });
        }
    };

    const handlePictureChange = (index: number, value: string) => {
        const newPics = [...form.pictureUrls];
        newPics[index] = value;
        setForm({ ...form, pictureUrls: newPics });
    };

    const handlePictureUpload = async (index: number, file?: File | null) => {
        if (!file) return;
        try {
            const url = await uploadImage(file);
            handlePictureChange(index, url);
        } catch (e) {
            console.error(e);
            setError("Image upload failed. Try a smaller file or different format.");
        }
    };

    const addPictureField = () => {
        setForm({ ...form, pictureUrls: [...form.pictureUrls, ""] });
    };

    // 🧾 Step 3: Submit form to backend
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const response = await fetch("http://localhost:8080/api/restaurant", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${keycloak.token}`,
                },
                body: JSON.stringify({
                    ...form,
                    schedule: {
                        dailyHours: {
                            MONDAY: { startTime: "09:00", endTime: "18:00" },
                            TUESDAY: { startTime: "09:00", endTime: "18:00" },
                        },
                    },
                }),
            });

            if (!response.ok) throw new Error("Failed to create restaurant");

            // ✅ redirect to dashboard after successful creation
            navigate("/dashboard", { replace: true });
        } catch (err: any) {
            setError(err.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    // 🕓 Step 4: Show loader while checking owner status
    if (checkingOwner) {
        return (
            <div className="loading-screen">
                <p>Checking your restaurant status...</p>
            </div>
        );
    }

    // 🧠 Step 5: Show restaurant creation form only if owner has none
    return (
        <div className="create-restaurant">
            <Navbar></Navbar>
            <div className="form-container">
                <h1>Register Your Restaurant</h1>
                <p>Complete the details below to get started 🍽️</p>

                <form onSubmit={handleSubmit}>
                    <label>
                        Restaurant Name
                        <input name="name" value={form.name} onChange={handleChange} required />
                    </label>

                    <label>
                        Contact Email
                        <input
                            name="contactEmail"
                            type="email"
                            value={form.contactEmail}
                            onChange={handleChange}
                            required
                        />
                    </label>

                    <label>
                        Cuisine Type
                        <select name="cuisineType" value={form.cuisineType} onChange={handleChange} required>
                            <option value="">Select cuisine</option>
                            <option value="ITALIAN">Italian</option>
                            <option value="JAPANESE">Japanese</option>
                            <option value="KOREAN">Korean</option>
                            <option value="BULGARIAN">Bulgarian</option>
                            <option value="MACEDONIAN">Macedonian</option>
                        </select>
                    </label>

                    <label>
                        Default Preparation Time (minutes)
                        <input
                            name="defaultPreparationTimeMinutes"
                            type="number"
                            min={1}
                            value={form.defaultPreparationTimeMinutes}
                            onChange={handleChange}
                        />
                    </label>

                    <fieldset>
                        <legend>Address</legend>
                        <input name="street" placeholder="Street" value={form.address.street} onChange={handleChange} required />
                        <input name="number" placeholder="Number" value={form.address.number} onChange={handleChange} required />
                        <input name="postalCode" placeholder="Postal Code" value={form.address.postalCode} onChange={handleChange} required />
                        <input name="city" placeholder="City" value={form.address.city} onChange={handleChange} required />
                    </fieldset>

                    <fieldset>
                        <legend>Picture URLs</legend>
                        {form.pictureUrls.map((url, idx) => (
                            <div key={idx} style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                                <input
                                    placeholder={`Picture URL #${idx + 1}`}
                                    value={url}
                                    onChange={(e) => handlePictureChange(idx, e.target.value)}
                                    style={{ flex: 1 }}
                                />
                                <label style={{
                                    padding: "0.5rem 0.75rem",
                                    border: "1px solid #ccc",
                                    borderRadius: 6,
                                    cursor: "pointer",
                                    background: "#f7f7f7"
                                }}>
                                    Upload
                                    <input
                                        type="file"
                                        accept="image/*"
                                        style={{ display: "none" }}
                                        onChange={(e) => handlePictureUpload(idx, e.target.files?.[0] || null)}
                                    />
                                </label>
                                {url && (
                                    <img
                                        src={url}
                                        alt={`preview-${idx}`}
                                        style={{ width: 56, height: 40, objectFit: "cover", borderRadius: 6, border: "1px solid #e5e7eb" }}
                                    />
                                )}
                            </div>
                        ))}
                        <button type="button" onClick={addPictureField} className="secondary-btn">
                            + Add Another Picture
                        </button>
                    </fieldset>

                    {error && <p className="error">{error}</p>}

                    <button type="submit" disabled={loading}>
                        {loading ? "Submitting..." : "Create Restaurant"}
                    </button>
                </form>
            </div>
        </div>
    );
}
