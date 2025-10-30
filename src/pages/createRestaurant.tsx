import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import keycloak from "../auth/keycloak";
import "../styles/_createRestaurant.scss";
import Navbar from "../components/navbar.tsx";
import { uploadImage } from "../api/files";

interface RestaurantFormData {
    ownerId: string;
    name: string;
    contactEmail: string;
    cuisineType: string;
    defaultPreparationTimeMinutes: number;
    pictureUrls: string[];
    address: {
        street: string;
        number: string;
        postalCode: string;
        city: string;
    };
}

export default function CreateRestaurant() {
    const navigate = useNavigate();
    const { register, handleSubmit, control, setValue, formState: { errors, isSubmitting } } = useForm<RestaurantFormData>({
        defaultValues: {
            ownerId: "",
            name: "",
            contactEmail: "",
            cuisineType: "",
            defaultPreparationTimeMinutes: 20,
            pictureUrls: [""],
            address: {
                street: "",
                number: "",
                postalCode: "",
                city: "",
            },
        },
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: "pictureUrls",
    });

    const [error, setError] = useState<string | null>(null);
    const [checkingOwner, setCheckingOwner] = useState(true);

    useEffect(() => {
        async function checkOwner() {
            try {
                const res = await fetch("http://localhost:8080/api/owner/me", {
                    headers: { Authorization: `Bearer ${keycloak.token}` },
                });
                if (res.ok) {
                    const owner = await res.json();
                    if (owner.restaurantId) {
                        navigate("/dashboard", { replace: true });
                        return;
                    }
                    setValue("ownerId", owner.id);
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
    }, [navigate, setValue]);

    const handlePictureUpload = async (index: number, file?: File | null) => {
        if (!file) return;
        try {
            const url = await uploadImage(file);
            setValue(`pictureUrls.${index}`, url);
        } catch (e) {
            console.error(e);
            setError("Image upload failed. Try a smaller file or different format.");
        }
    };

    const onSubmit = async (data: RestaurantFormData) => {
        setError(null);
        try {
            const response = await fetch("http://localhost:8080/api/restaurant", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${keycloak.token}`,
                },
                body: JSON.stringify({
                    ...data,
                    schedule: {
                        dailyHours: {
                            MONDAY: { startTime: "09:00", endTime: "18:00" },
                            TUESDAY: { startTime: "09:00", endTime: "18:00" },
                        },
                    },
                }),
            });

            if (!response.ok) throw new Error("Failed to create restaurant");

            navigate("/dashboard", { replace: true });
        } catch (err: any) {
            setError(err.message || "Something went wrong");
        }
    };

    if (checkingOwner) {
        return (
            <div className="loading-screen">
                <p>Checking your restaurant status...</p>
            </div>
        );
    }

    return (
        <div className="create-restaurant">
            <Navbar></Navbar>
            <div className="form-container">
                <h1>Register Your Restaurant</h1>
                <p>Complete the details below to get started 🍽️</p>

                <form onSubmit={handleSubmit(onSubmit)}>
                    <label>
                        Restaurant Name
                        <input
                            {...register("name", { required: "Restaurant name is required" })}
                        />
                        {errors.name && <span className="error">{errors.name.message}</span>}
                    </label>

                    <label>
                        Contact Email
                        <input
                            type="email"
                            {...register("contactEmail", {
                                required: "Email is required",
                                pattern: {
                                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                    message: "Invalid email address"
                                }
                            })}
                        />
                        {errors.contactEmail && <span className="error">{errors.contactEmail.message}</span>}
                    </label>

                    <label>
                        Cuisine Type
                        <select {...register("cuisineType", { required: "Cuisine type is required" })}>
                            <option value="">Select cuisine</option>
                            <option value="ITALIAN">Italian</option>
                            <option value="JAPANESE">Japanese</option>
                            <option value="KOREAN">Korean</option>
                            <option value="BULGARIAN">Bulgarian</option>
                            <option value="MACEDONIAN">Macedonian</option>
                        </select>
                        {errors.cuisineType && <span className="error">{errors.cuisineType.message}</span>}
                    </label>

                    <label>
                        Default Preparation Time (minutes)
                        <input
                            type="number"
                            min={1}
                            {...register("defaultPreparationTimeMinutes", {
                                valueAsNumber: true,
                                min: { value: 1, message: "Must be at least 1 minute" }
                            })}
                        />
                        {errors.defaultPreparationTimeMinutes && <span className="error">{errors.defaultPreparationTimeMinutes.message}</span>}
                    </label>

                    <fieldset>
                        <legend>Address</legend>
                        <input
                            placeholder="Street"
                            {...register("address.street", { required: "Street is required" })}
                        />
                        {errors.address?.street && <span className="error">{errors.address.street.message}</span>}
                        <input
                            placeholder="Number"
                            {...register("address.number", { required: "Number is required" })}
                        />
                        {errors.address?.number && <span className="error">{errors.address.number.message}</span>}
                        <input
                            placeholder="Postal Code"
                            {...register("address.postalCode", { required: "Postal code is required" })}
                        />
                        {errors.address?.postalCode && <span className="error">{errors.address.postalCode.message}</span>}
                        <input
                            placeholder="City"
                            {...register("address.city", { required: "City is required" })}
                        />
                        {errors.address?.city && <span className="error">{errors.address.city.message}</span>}
                    </fieldset>

                    <fieldset>
                        <legend>Picture URLs</legend>
                        {fields.map((field, idx) => (
                            <div key={field.id} style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                                <Controller
                                    name={`pictureUrls.${idx}`}
                                    control={control}
                                    render={({ field: urlField }) => (
                                        <input
                                            placeholder={`Picture URL #${idx + 1}`}
                                            {...urlField}
                                            style={{ flex: 1 }}
                                        />
                                    )}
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
                                {fields.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => remove(idx)}
                                        className="secondary-btn"
                                        style={{ padding: "0.5rem", minWidth: "auto" }}
                                    >
                                        Remove
                                    </button>
                                )}
                                <Controller
                                    name={`pictureUrls.${idx}`}
                                    control={control}
                                    render={({ field: urlField }) => (
                                        urlField.value && (
                                            <img
                                                src={urlField.value}
                                                alt={`preview-${idx}`}
                                                style={{ width: 56, height: 40, objectFit: "cover", borderRadius: 6, border: "1px solid #e5e7eb" }}
                                            />
                                        )
                                    )}
                                />
                            </div>
                        ))}
                        <button type="button" onClick={() => append("")} className="secondary-btn">
                            + Add Another Picture
                        </button>
                    </fieldset>

                    {error && <p className="error">{error}</p>}

                    <button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? "Submitting..." : "Create Restaurant"}
                    </button>
                </form>
            </div>
        </div>
    );
}
