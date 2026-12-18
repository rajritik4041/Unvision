"use client";

import React, { useEffect, useState } from "react";
import Navbar from "@/app/components/navbar/page";
import { useAuth } from "@/app/components/AuthProvider/page";
import { Country, State, City } from "country-state-city";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMarker, faPenToSquare } from "@fortawesome/free-solid-svg-icons";
import Footer from "@/app/components/footer/page";
import { API_BASE_URL, resolveAssetUrl } from "@/services/api";

type UserType = {
    first_name?: string;
    last_name?: string;
    date_of_birth?: string;
    profilePic?: string;
    age?: number;
    username?: string;
    email?: string;
    country?: string;
    state?: string;
    city?: string;
    gender?: string;
    Bio?: string;
};

export default function Update() {
    const { user, loading } = useAuth() as {
        user: UserType | null;
        loading: boolean;
    };

    const [data, setData] = useState<UserType | null>(null);
    const [profileFile, setProfileFile] = useState<File | null>(null);
    const [saving, setSaving] = useState(false);
    const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

    const [countries, setCountries] = useState<ReturnType<typeof Country.getAllCountries>>([]);
    const [states, setStates] = useState<ReturnType<typeof State.getStatesOfCountry>>([]);
    const [cities, setCities] = useState<ReturnType<typeof City.getCitiesOfState>>([]);

    useEffect(() => {
        setCountries(Country.getAllCountries());
    }, []);



    useEffect(() => {
        if (!user) return;

        // ✅ Find country (name OR isoCode)
        const countryObj = Country.getAllCountries().find(
            (c) => c.name === user.country || c.isoCode === user.country
        );

        // ✅ Find state
        const stateObj = countryObj
            ? State.getStatesOfCountry(countryObj.isoCode).find(
                (s) => s.name === user.state || s.isoCode === user.state
            )
            : null;

        setData({
            ...user,
            country: countryObj?.isoCode || "",
            state: stateObj?.isoCode || "",
            city: user.city || "",
        });
    }, [user]);

    useEffect(() => {
        if (data?.country) {
            setStates(State.getStatesOfCountry(data.country));
            setCities([]);
        }
    }, [data?.country]);

    useEffect(() => {
        if (data?.country && data?.state) {
            setCities(City.getCitiesOfState(data.country, data.state));
        }
    }, [data?.state, data?.country]);

    const UpdateSetData = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;

        setData((prev) => {
            if (!prev) return prev;

            const updated = { ...prev, [name]: value };

            // 🔥 Reset state & city when country changes
            if (name === "country") {
                updated.state = "";
                updated.city = "";
            }

            // 🔥 Reset city when state changes
            if (name === "state") {
                updated.city = "";
            }

            return updated;
        });
    };
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setProfileFile(e.target.files[0]);
        }
    };

    const SubmitUpdateData = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setStatusMsg(null);

        try {
            const formData = new FormData();
            const allowedFields = [
                "first_name",
                "last_name",
                "username",
                "Bio",
                "date_of_birth",
                "age",
                "country",
                "state",
                "city",
                "gender",
            ] as const;

            if (data) {
                for (const key of allowedFields) {
                    const value = data[key];
                    if (value !== undefined && value !== null && String(value).trim() !== "") {
                        formData.append(key, String(value));
                    }
                }
            }

            if (profileFile) {
                formData.append("file", profileFile);
            }

            const token = localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/profile/set`, {
                method: "POST",
                headers: token ? { Authorization: `Bearer ${token}` } : {},
                body: formData,
                credentials: "include",
            });
            const result = await res.json();
            if (!res.ok || !result.success) {
                setStatusMsg({
                    type: "error",
                    text: result?.detail || result?.message || "Failed to update profile.",
                });
                return;
            }
            if (result.user) {
                setData((prev) => ({ ...prev, ...result.user }));
            }
            setStatusMsg({ type: "success", text: "Profile updated successfully!" });
        } catch {
            setStatusMsg({ type: "error", text: "Network error while updating profile." });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-[#F7FAF7] text-[#172B20]">
            <Navbar />

            <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-10">
                <div className="unvision-card p-6 sm:p-8">
                    <h1 className="text-2xl font-bold text-[#14532D] text-center mb-6">
                        Profile Settings
                    </h1>

                    <div className="flex flex-col items-center mb-6">
                        {user && (
                            <img
                                src={resolveAssetUrl(data?.profilePic || user?.profilePic)}
                                className="object-cover rounded-full w-32 h-32 border-2 border-[#E2EADF]"
                                alt="profile"
                            />
                        )}
                        <label className="mt-3 cursor-pointer inline-flex items-center gap-2 text-xs font-semibold text-[#14532D] bg-[#DCFCE7] hover:bg-[#bbf7d0] px-4 py-2 rounded-xl transition">
                            <FontAwesomeIcon icon={faPenToSquare} />
                            Change Photo
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                className="hidden"
                            />
                        </label>
                    </div>

                {loading ? (
                    <p className="text-center text-sm text-[#647568]">Loading profile...</p>
                ) : data ? (
                    <form onSubmit={SubmitUpdateData} className="space-y-4">
                        <div className="w-full grid md:grid-cols-2 gap-4 grid-cols-1">
                            <input
                                type="text"
                                name="first_name"
                                placeholder="First Name"
                                value={data.first_name || ""}
                                onChange={UpdateSetData}
                                className="unvision-input"
                            />

                            <input
                                type="text"
                                name="last_name"
                                placeholder="Last Name"
                                value={data.last_name || ""}
                                onChange={UpdateSetData}
                                className="unvision-input"
                            />
                        </div>
                        <div className="w-full grid md:grid-cols-2 gap-4 grid-cols-1">
                            <input
                                type="text"
                                name="username"
                                placeholder="Username"
                                value={data.username || ""}
                                onChange={UpdateSetData}
                                className="unvision-input"
                            />

                            <input
                                type="text"
                                name="Bio"
                                value={data.Bio || ""}
                                onChange={UpdateSetData}
                                className="unvision-input"
                                placeholder="Enter Bio"
                            />
                        </div>
                        <div className="w-full grid md:grid-cols-2 gap-4 grid-cols-1">
                            <input
                                type="text"
                                name="date_of_birth"
                                placeholder="YYYY-MM-DD"
                                value={data.date_of_birth || ""}
                                onChange={UpdateSetData}
                                className="unvision-input"
                            />

                            <input
                                type="number"
                                name="age"
                                placeholder="Age"
                                value={data.age || ""}
                                onChange={UpdateSetData}
                                className="unvision-input"
                            />
                        </div>
                        <div className="w-full grid md:grid-cols-2 gap-4 grid-cols-1">
                            <select
                                name="country"
                                value={data.country || ""}
                                onChange={UpdateSetData}
                                className="unvision-input"
                            >
                                <option value="">Select Country</option>
                                {countries.map((c) => (
                                    <option key={c.isoCode} value={c.isoCode}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>

                            <select
                                name="state"
                                value={data.state || ""}
                                onChange={UpdateSetData}
                                className="unvision-input"
                            >
                                <option value="">Select State</option>
                                {states.map((s, index) => (
                                    <option key={index} value={s.isoCode}>
                                        {s.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="w-full grid md:grid-cols-2 gap-4 grid-cols-1">
                            <select
                                name="city"
                                value={data.city || ""}
                                onChange={UpdateSetData}
                                className="unvision-input"
                            >
                                <option value="">Select City</option>
                                {cities.map((c, index) => (
                                    <option key={index} value={c.name}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>

                            <select
                                name="gender"
                                value={data.gender || ""}
                                onChange={UpdateSetData}
                                className="unvision-input"
                            >
                                <option value="">Select Gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        {statusMsg && (
                            <p className={`text-sm text-center rounded-lg px-3 py-2 ${statusMsg.type === "success" ? "bg-[#DCFCE7] text-[#14532D] font-semibold" : "bg-red-50 text-[#DC2626] font-semibold"}`}>
                                {statusMsg.text}
                            </p>
                        )}
                        <div className="pt-2 flex justify-center">
                            <button
                                type="submit"
                                disabled={saving}
                                className="btn-primary inline-flex items-center gap-2 text-sm"
                            >
                                <FontAwesomeIcon icon={faMarker} />
                                {saving ? "Updating..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                ) : (
                    <p className="text-center text-sm text-[#647568]">No user profile found.</p>
                )}
                </div>
            </main>
            <Footer />
        </div>
    );
}