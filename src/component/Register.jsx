import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../api/auth";
import { getAllLocations } from "../api/location";

function Register() {
  const [fullname, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [villages, setVillages] = useState([]);
  const [selectedVillageId, setSelectedVillageId] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    getAllLocations()
      .then((res) => {
        const villagesOnly = res.data.filter((loc) => loc.type === "VILLAGE");
        setVillages(villagesOnly);
        if (villagesOnly.length > 0) setSelectedVillageId(villagesOnly[0].id);
      })
      .catch((err) => console.error("Error fetching villages:", err));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const data = {
      fullname,
      email,
      password,
      location: { id: selectedVillageId },
    };
    setIsSubmitting(true);
    setStatus({ type: "", message: "" });

    try {
      await register(data);
      setStatus({ type: "success", message: "Account created successfully. You can login now." });
      navigate("/");
    } catch (error) {
      console.error(error);
      setStatus({ type: "error", message: "Registration failed. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-100 via-white to-cyan-50 animate-fade-in py-10">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] pointer-events-none fixed"></div>
      
      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-md flex flex-col gap-5 bg-white/70 backdrop-blur-xl border border-white/50 rounded-[2rem] p-8 sm:p-10 shadow-[0_20px_60px_-15px_rgba(79,70,229,0.15)] animate-slide-up my-auto"
        noValidate
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl -z-10"></div>
        
        <div className="flex flex-col gap-2 mb-2">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center mb-2 shadow-lg shadow-indigo-500/30">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Create Account</h1>
          <p className="text-sm text-slate-500 font-medium">Join us today. It only takes a minute.</p>
        </div>

        {status.message && (
          <div
            className={`rounded-xl px-4 py-3 text-sm font-medium border animate-fade-in ${
              status.type === "error"
                ? "bg-red-50/80 text-red-600 border-red-100"
                : "bg-emerald-50/80 text-emerald-600 border-emerald-100"
            }`}
          >
            {status.message}
          </div>
        )}

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-slate-700 ml-1" htmlFor="fullName">
              Full Name
            </label>
            <input
              value={fullname}
              onChange={(e) => setFullName(e.target.value)}
              className="input"
              type="text"
              id="fullName"
              placeholder="John Doe"
              autoComplete="name"
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-slate-700 ml-1" htmlFor="email">
              Email Address
            </label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              type="email"
              id="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-slate-700 ml-1" htmlFor="password">
              Password
            </label>
            <div className="relative flex items-center group">
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input pr-14"
                type={showPassword ? "text" : "password"}
                id="password"
                placeholder="Create a strong password"
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="absolute right-4 text-xs font-semibold text-slate-400 hover:text-indigo-600 transition-colors bg-white px-1"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "HIDE" : "SHOW"}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-slate-700 ml-1">Village (Location)</label>
            <select
              value={selectedVillageId}
              onChange={(e) => setSelectedVillageId(e.target.value)}
              className="input cursor-pointer appearance-none"
              required
            >
              {villages.map((village) => (
                <option key={village.id} value={village.id}>
                  {village.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-4 mt-2">
          <button className="btn w-full flex items-center justify-center gap-2" type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creating account...
              </>
            ) : "Create Account"}
          </button>
          
          <p className="text-center text-sm font-medium text-slate-500">
            Already have an account?{" "}
            <Link className="text-indigo-600 hover:text-indigo-700 hover:underline transition-colors font-semibold" to="/">
              Sign in
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}

export default Register;