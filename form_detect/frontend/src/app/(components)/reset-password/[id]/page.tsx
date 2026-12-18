"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { API_BASE_URL } from "@/services/api";

type VerifyType = { password: string; ccpassword: string };
type ErrorType = {
    email?: string;
    general?: string;
    password?: string;
};
export default function ResetPasswordPage() {
    const params = useParams();
    const router = useRouter();
    const { handleSubmit } = useForm();
    const id = params?.id as string;
    const [errors, setErrors] = useState<ErrorType>({});
    const [successMsg, setSuccessMsg] = useState<string>("");
    const [verify, setVerify] = useState<VerifyType>({
        password: "",
        ccpassword: "",
    });
    //   const api = process.env.NEXT_PUBLIC_API_URL || "https://unvision-first.onrender.com";

    const setdata = (e: ChangeEvent<HTMLInputElement>) => {
        setVerify({ ...verify, [e.target.name]: e.target.value });
        setErrors((prev) => ({ ...prev, [e.target.name]: "", }));
    };
    const automail = async (): Promise<void> => {
        try {
            const res = await fetch("/api/send-reset-message", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
                credentials: "include",
            });

            if (!res.ok) {
                console.log("Mail sending failed");
            }
        } catch (error) {
            console.log("Automail error:", error);
        }
    };
    const Submited = async (): Promise<void> => {
        setErrors({});
        setSuccessMsg("");
        if (verify.password !== verify.ccpassword) {
            setErrors({ password: "Passwords do not match" });
            return;
        }
        try {
            const res = await fetch(`${API_BASE_URL}/reset-password/${id}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    password: verify.password,
                    confirmPassword: verify.ccpassword,
                }),
                credentials: "include",
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                const detailMsg = Array.isArray(data?.detail)
                    ? data.detail[0]?.msg?.replace("Value error, ", "")
                    : data?.detail || data?.message;
                setErrors({ password: detailMsg || "Password reset failed" });
                return;
            }
            await automail();
            setSuccessMsg("Password updated! Redirecting to login...");
            setTimeout(() => router.push("/login"), 1200);
        } catch {
            setErrors({ password: "Server error. Please try again." });
        }
    };
   const setinputclass = "peer  w-full  px-4 pt-6 pb-2 pr-10 rounded-xl border border-gray-300 focus:outline-none focus:ring-1 focus:ring-grey-500 focus:border-grey-500 text-sm";
  const setlabelclass =
    "absolute left-4 top-3 text-gray-500 text-sm transition-all duration-200 pointer-events-none peer-focus:top-1 peer-focus:text-xs peer-focus:text-black-500 peer-valid:top-1 peer-valid:text-xs"; 

    return (
        <div className="bg-green-200 min-h-screen text-black flex justify-center items-center">
            <div className="border-2 max-h-fit  rounded-2xl shadow-xl p-8 max-w-fit bg-white">

                <h2 className="text-center mb-6 text-green-700 text-2xl  font-extrabold">🌿 Reset Password</h2>
                {/* <p>User ID: {id}</p> */}
                <form onSubmit={handleSubmit(Submited)} className="w-full text-black" >
                    <div className="relative w-full mt-4 ">
                        <input type="password" name="password" onChange={setdata} required className={setinputclass} />
                        <label htmlFor="password" className={setlabelclass} > Enter New Password : </label>
                    </div>
                    <div className="relative w-full mt-4 ">
                        <input type="password" name="ccpassword" onChange={setdata} required className={setinputclass} />
                        <label htmlFor="ccpassword" className={setlabelclass} > Comform Password : </label>
                    </div>
                    
                    {errors.password && (
                        <p className="text-red-600 text-sm mt-2">
                            {errors.password}
                        </p>
                    )}
                    {successMsg && (
                        <p className="text-green-600 text-sm mt-2">{successMsg}</p>
                    )}
                    <div className="text-center w-full mt-4">
                        <input type="submit" value="Reset Password" className="bg-green-500 rounded-lg px-3 py-2" />
                    </div>
                </form>
            </div>
        </div>
    );
}