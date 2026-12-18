"use client";
import Link from "next/link";
import { useState, useEffect, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { Country, State, City } from "country-state-city";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash, faCheck } from "@fortawesome/free-solid-svg-icons";
import Navbar from "@/app/components/navbar/page";
import Footer from "@/app/components/footer/page";
import { API_BASE_URL } from "@/services/api";

type UserType = {
  first_name: string;
  last_name: string;
  date_of_birth: string;
  age: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  country: string;
  state: string;
  city: string;
  otp: string;
  csrfToken: string;
  gender: string;
};

type ErrorType = { [key: string]: string };

export default function Signup() {
  const router = useRouter();
  const [countries, setCountries] = useState<ReturnType<typeof Country.getAllCountries>>([]);
  const [states, setStates] = useState<ReturnType<typeof State.getStatesOfCountry>>([]);
  const [cities, setCities] = useState<ReturnType<typeof City.getCitiesOfState>>([]);
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [selectedState, setSelectedState] = useState<string>("");
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [csrfToken, setCsrfToken] = useState<string>("");
  const [errors, setErrors] = useState<ErrorType>({});
  const [otpError, setOtpError] = useState<string>("");
  const [otpMessage, setOtpMessage] = useState<string>("");
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [step, setStep] = useState<1 | 2>(1);
  const [sendingOtp, setSendingOtp] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);

  const [user, setUser] = useState<UserType>({
    first_name: "",
    last_name: "",
    date_of_birth: "",
    age: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    country: "",
    state: "",
    city: "",
    otp: "",
    csrfToken: "",
    gender: "",
  });

  useEffect(() => {
    setCountries(Country.getAllCountries());
  }, []);

  useEffect(() => {
    fetch("/api/csrf-token")
      .then((res) => res.json())
      .then((data: { csrfToken?: string }) => {
        if (data?.csrfToken) setCsrfToken(data.csrfToken);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedCountry) {
      setStates(State.getStatesOfCountry(selectedCountry));
      setCities([]);
    }
  }, [selectedCountry]);

  useEffect(() => {
    if (selectedCountry && selectedState) {
      setCities(City.getCitiesOfState(selectedCountry, selectedState));
    }
  }, [selectedState, selectedCountry]);

  const inputClass =
    "w-full bg-white px-3.5 py-2.5 rounded-xl border border-[#E2EADF] text-sm text-[#172B20] placeholder:text-[#647568]/60 focus:outline-none focus:ring-2 focus:ring-[#1E5631]/25 focus:border-[#1E5631] transition";
  const labelClass = "block text-xs font-semibold text-[#172B20] mb-1.5";

  const setdata = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const isSelect = e.target.tagName === "SELECT";
    const selectEl = e.target as HTMLSelectElement;
    const resolvedValue =
      isSelect && name !== "gender"
        ? selectEl.options[selectEl.selectedIndex]?.text || ""
        : value;

    setUser((prev) => ({ ...prev, [name]: resolvedValue }));
    setErrors((prev) => ({ ...prev, [name]: "", general: "" }));
  };

  const validateFirstPage = () => {
    const newErrors: ErrorType = {};
    if (!user.first_name.trim()) newErrors.first_name = "First name is required";
    if (!user.last_name.trim()) newErrors.last_name = "Last name is required";
    if (!user.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email.trim())) {
      newErrors.email = "Enter a valid email address";
    }

    const calculateAge = (dob: string) => {
      const birthDate = new Date(dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      return age;
    };

    if (!user.date_of_birth) newErrors.date_of_birth = "Date of birth is required";
    if (!user.age) {
      newErrors.age = "Age is required";
    } else if (Number(user.age) < 18) {
      newErrors.age = "Must be at least 18 years old";
    }
    if (user.date_of_birth && user.age) {
      const calculated = calculateAge(user.date_of_birth);
      if (calculated !== Number(user.age)) {
        newErrors.age = "Age does not match date of birth";
      }
    }

    if (!user.username.trim()) newErrors.username = "Username is required";
    if (!user.country) newErrors.country = "Select a country";
    if (!user.state) newErrors.state = "Select a state";
    if (!user.city) newErrors.city = "Select a city";
    if (!user.gender) newErrors.gender = "Select your gender";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (validateFirstPage()) {
      setStep(2);
    }
  };

  const generateOTP = async () => {
    if (sendingOtp) return;
    setOtpError("");
    setOtpMessage("");
    const email = user.email.trim();
    if (!email) {
      setOtpError("Please enter your email first.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setOtpError("Invalid email format.");
      return;
    }

    try {
      setSendingOtp(true);
      const res = await fetch("/api/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setOtpError(data.message || "Failed to send OTP.");
        return;
      }
      setOtpMessage("Verification code sent to your email.");
    } catch {
      setOtpError("Network error while sending OTP. Please try again.");
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrors({});
    setSuccessMsg("");

    if (!user.otp.trim()) {
      setErrors({ otp: "OTP is required" });
      return;
    }
    if (!user.password) {
      setErrors({ password: "Password is required" });
      return;
    }
    if (user.password !== user.confirmPassword) {
      setErrors({ confirmPassword: "Passwords do not match" });
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch(`${API_BASE_URL}/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "CSRF-Token": csrfToken,
        },
        body: JSON.stringify({
          ...user,
          age: user.age ? Number(user.age) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const errorObj: ErrorType = {};
        if (data?.detail) {
          if (Array.isArray(data.detail)) {
            data.detail.forEach((err: { loc?: string[]; msg?: string }) => {
              const field = err.loc?.[1];
              if (field && err.msg) {
                errorObj[field] = err.msg.replace("Value error, ", "");
              }
            });
          } else if (typeof data.detail === "object") {
            Object.keys(data.detail).forEach((key) => {
              errorObj[key] = data.detail[key];
            });
          } else if (typeof data.detail === "string") {
            errorObj.general = data.detail;
          } else {
            errorObj.general = "Signup failed. Please check your details.";
          }
        } else {
          errorObj.general = data?.message || "Signup failed.";
        }
        setErrors(errorObj);
        return;
      }

      setSuccessMsg("Account created successfully! Redirecting to login...");
      setTimeout(() => router.push("/login"), 1200);
    } catch {
      setErrors({ general: "Unable to connect to server. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF5] text-[#172B20]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-2xl bg-white rounded-2xl border border-[#E2EADF] shadow-sm p-6 sm:p-8">
          <div className="text-center mb-6">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-[#F7FAF5] text-[#1E5631] border border-[#E2EADF] mb-3">
              Create your Unvision account
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#172B20]">
              Join Unvision AI
            </h1>
            <p className="text-sm text-[#647568] mt-1">
              Get instant livestock breed recognition and farm analytics.
            </p>
          </div>

          {/* Step Progress Indicator */}
          <div className="flex items-center justify-center gap-3 mb-8" aria-label="Signup progress">
            <div className="flex items-center gap-2">
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                  step === 1
                    ? "bg-[#123B2A] text-white"
                    : "bg-[#A3D977] text-[#123B2A]"
                }`}
              >
                {step > 1 ? <FontAwesomeIcon icon={faCheck} className="w-3 h-3" /> : "1"}
              </span>
              <span className={`text-xs font-semibold ${step === 1 ? "text-[#172B20]" : "text-[#647568]"}`}>
                Personal &amp; Location
              </span>
            </div>
            <div className={`h-0.5 w-10 ${step === 2 ? "bg-[#123B2A]" : "bg-[#E2EADF]"}`} />
            <div className="flex items-center gap-2">
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                  step === 2
                    ? "bg-[#123B2A] text-white"
                    : "bg-[#F7FAF5] text-[#647568] border border-[#E2EADF]"
                }`}
              >
                2
              </span>
              <span className={`text-xs font-semibold ${step === 2 ? "text-[#172B20]" : "text-[#647568]"}`}>
                Verify &amp; Security
              </span>
            </div>
          </div>

          <form onSubmit={handleSignupSubmit} noValidate>
            {step === 1 ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="first_name" className={labelClass}>First Name</label>
                    <input
                      id="first_name"
                      type="text"
                      name="first_name"
                      value={user.first_name}
                      onChange={setdata}
                      placeholder="e.g. Ramesh"
                      className={inputClass}
                    />
                    {errors.first_name && <p className="text-red-600 text-xs mt-1">{errors.first_name}</p>}
                  </div>
                  <div>
                    <label htmlFor="last_name" className={labelClass}>Last Name</label>
                    <input
                      id="last_name"
                      type="text"
                      name="last_name"
                      value={user.last_name}
                      onChange={setdata}
                      placeholder="e.g. Yadav"
                      className={inputClass}
                    />
                    {errors.last_name && <p className="text-red-600 text-xs mt-1">{errors.last_name}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="email" className={labelClass}>Email Address</label>
                    <input
                      id="email"
                      type="email"
                      name="email"
                      value={user.email}
                      onChange={setdata}
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                    {errors.email && <p className="text-red-600 text-xs mt-1">{errors.email}</p>}
                  </div>
                  <div>
                    <label htmlFor="username" className={labelClass}>Username</label>
                    <input
                      id="username"
                      type="text"
                      name="username"
                      value={user.username}
                      onChange={setdata}
                      placeholder="letters, numbers, _"
                      className={inputClass}
                    />
                    {errors.username && <p className="text-red-600 text-xs mt-1">{errors.username}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="date_of_birth" className={labelClass}>Date of Birth</label>
                    <input
                      id="date_of_birth"
                      type="date"
                      name="date_of_birth"
                      value={user.date_of_birth}
                      onChange={setdata}
                      className={inputClass}
                    />
                    {errors.date_of_birth && <p className="text-red-600 text-xs mt-1">{errors.date_of_birth}</p>}
                  </div>
                  <div>
                    <label htmlFor="age" className={labelClass}>Age</label>
                    <input
                      id="age"
                      type="number"
                      name="age"
                      value={user.age}
                      onChange={setdata}
                      placeholder="18+"
                      className={inputClass}
                    />
                    {errors.age && <p className="text-red-600 text-xs mt-1">{errors.age}</p>}
                  </div>
                  <div>
                    <label htmlFor="gender" className={labelClass}>Gender</label>
                    <select
                      id="gender"
                      name="gender"
                      value={user.gender}
                      onChange={setdata}
                      className={inputClass}
                    >
                      <option value="">Select</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                    {errors.gender && <p className="text-red-600 text-xs mt-1">{errors.gender}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="country" className={labelClass}>Country</label>
                    <select
                      id="country"
                      name="country"
                      value={selectedCountry}
                      onChange={(e) => {
                        setSelectedCountry(e.target.value);
                        setSelectedState("");
                        setSelectedCity("");
                        setdata(e);
                      }}
                      className={inputClass}
                    >
                      <option value="">Select Country</option>
                      {countries.map((c) => (
                        <option key={c.isoCode} value={c.isoCode}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    {errors.country && <p className="text-red-600 text-xs mt-1">{errors.country}</p>}
                  </div>
                  <div>
                    <label htmlFor="state" className={labelClass}>State</label>
                    <select
                      id="state"
                      name="state"
                      value={selectedState}
                      onChange={(e) => {
                        setSelectedState(e.target.value);
                        setSelectedCity("");
                        setdata(e);
                      }}
                      className={inputClass}
                    >
                      <option value="">Select State</option>
                      {states.map((s, idx) => (
                        <option key={s.isoCode || `${s.name}-${idx}`} value={s.isoCode || s.name}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                    {errors.state && <p className="text-red-600 text-xs mt-1">{errors.state}</p>}
                  </div>
                  <div>
                    <label htmlFor="city" className={labelClass}>City</label>
                    <select
                      id="city"
                      name="city"
                      value={selectedCity}
                      onChange={(e) => {
                        setSelectedCity(e.target.value);
                        setdata(e);
                      }}
                      className={inputClass}
                    >
                      <option value="">Select City</option>
                      {cities.map((c, idx) => (
                        <option key={`${c.name}-${c.stateCode}-${idx}`} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    {errors.city && <p className="text-red-600 text-xs mt-1">{errors.city}</p>}
                  </div>
                </div>

                <div className="pt-4 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="flex-1 py-2.5 px-6 rounded-xl bg-[#123B2A] hover:bg-[#1E5631] text-white font-semibold text-sm transition cursor-pointer"
                  >
                    Continue to Verification
                  </button>
                  <Link
                    href="/"
                    className="py-2.5 px-6 rounded-xl border border-[#E2EADF] text-[#647568] hover:text-[#172B20] hover:bg-[#F7FAF5] font-semibold text-sm text-center transition"
                  >
                    Cancel
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl bg-[#F7FAF5] border border-[#E2EADF] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#647568]">Verification email</p>
                    <p className="text-sm font-semibold text-[#172B20] break-all">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={generateOTP}
                    disabled={sendingOtp}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#1E5631] hover:bg-[#123B2A] text-white disabled:opacity-60 transition shrink-0 cursor-pointer"
                  >
                    {sendingOtp ? "Sending..." : "Send OTP"}
                  </button>
                </div>

                {otpMessage && (
                  <p className="text-xs font-medium text-[#1E5631] bg-[#A3D977]/25 px-3 py-2 rounded-lg">
                    {otpMessage}
                  </p>
                )}
                {otpError && (
                  <p className="text-xs font-medium text-red-700 bg-red-50 px-3 py-2 rounded-lg">
                    {otpError}
                  </p>
                )}

                <div>
                  <label htmlFor="otp" className={labelClass}>6-Digit Email OTP</label>
                  <input
                    id="otp"
                    type="number"
                    name="otp"
                    value={user.otp}
                    onChange={setdata}
                    placeholder="Enter OTP sent to your email"
                    className={inputClass}
                  />
                  {errors.otp && <p className="text-red-600 text-xs mt-1">{errors.otp}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="password" className={labelClass}>Password</label>
                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={user.password}
                        onChange={setdata}
                        placeholder="Min 8 chars, A-Z, 0-9, !@#$"
                        className={`${inputClass} pr-10`}
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#647568] hover:text-[#172B20] cursor-pointer"
                      >
                        <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} className="w-4 h-4" />
                      </button>
                    </div>
                    {errors.password && <p className="text-red-600 text-xs mt-1">{errors.password}</p>}
                  </div>

                  <div>
                    <label htmlFor="confirmPassword" className={labelClass}>Confirm Password</label>
                    <div className="relative">
                      <input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        value={user.confirmPassword}
                        onChange={setdata}
                        placeholder="Re-enter password"
                        className={`${inputClass} pr-10`}
                      />
                      <button
                        type="button"
                        aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#647568] hover:text-[#172B20] cursor-pointer"
                      >
                        <FontAwesomeIcon icon={showConfirmPassword ? faEyeSlash : faEye} className="w-4 h-4" />
                      </button>
                    </div>
                    {errors.confirmPassword && <p className="text-red-600 text-xs mt-1">{errors.confirmPassword}</p>}
                  </div>
                </div>

                {errors.email && <p className="text-red-600 text-xs">{errors.email}</p>}
                {errors.username && <p className="text-red-600 text-xs">{errors.username}</p>}
                {errors.general && (
                  <p className="text-red-700 text-xs bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {errors.general}
                  </p>
                )}
                {successMsg && (
                  <p className="text-[#123B2A] text-xs font-semibold bg-[#A3D977]/30 border border-[#A3D977] rounded-lg px-3 py-2">
                    {successMsg}
                  </p>
                )}

                <div className="pt-3 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="py-2.5 px-6 rounded-xl border border-[#E2EADF] text-[#647568] hover:text-[#172B20] hover:bg-[#F7FAF5] font-semibold text-sm transition cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-2.5 px-6 rounded-xl bg-[#123B2A] hover:bg-[#1E5631] text-white font-semibold text-sm disabled:opacity-60 transition cursor-pointer"
                  >
                    {submitting ? "Creating account..." : "Create Account"}
                  </button>
                </div>
              </div>
            )}
          </form>

          <div className="mt-6 pt-6 border-t border-[#E2EADF] text-center space-y-4">
            <button
              type="button"
              onClick={() => {
                window.location.href = `${API_BASE_URL}/auth/google`;
              }}
              className="w-full py-2.5 px-4 rounded-xl border border-[#E2EADF] bg-white hover:bg-[#F7FAF5] text-sm font-semibold text-[#172B20] transition cursor-pointer"
            >
              Continue with Google
            </button>

            <p className="text-sm text-[#647568]">
              Already have an account?{" "}
              <Link href="/login" className="text-[#1E5631] font-semibold hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
