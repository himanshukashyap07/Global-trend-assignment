"use client";

import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState } from "react";
import toast from "react-hot-toast";

export default function Login() {
  const [userdata, setUserdata] = useState({
    email: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  async function handleLogin() {
    try {
      setIsLoading(true);
      if (!userdata.email) {
        toast.error("Email is required");
        setIsLoading(false);
        return;
      }
      if (!userdata.password) {
        toast.error("Password is required");
        setIsLoading(false);
        return;
      }
      const res = await signIn("credentials", {
        email: userdata.email,
        password: userdata.password,
        redirect: false,
      });
      if (!res || res.error) {
        toast.error("Invalid email or password");
        setIsLoading(false);
        return;
      }
      toast.success("Logged in successfully");
      setUserdata({ email: "", password: "" });
      setIsLoading(false);
      router.replace("/");
    } catch (_error) {
      toast.error("An error occurred while logging in");
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 bg-blue-100">
      <div className="max-w-md w-full bg-white p-8 md:p-12 border border-slate-100 rounded-[2.5rem]">
        <div className="mb-10 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Sign In</h1>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label
              htmlFor="email"
              className="text-xs font-bold text-slate-700 uppercase ml-1"
            >
              Email
            </label>
            <input
              id="email"
              className="w-full bg-slate-50 border-transparent border-2 focus:border-indigo-500 focus:bg-white rounded-2xl px-5 py-3 text-slate-800 outline-none transition-all placeholder:text-slate-300"
              type="email"
              placeholder="your@email.com"
              value={userdata.email}
              onChange={(e) =>
                setUserdata({ ...userdata, email: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="password"
              className="text-xs font-bold text-slate-700 uppercase ml-1"
            >
              Password
            </label>
            <input
              id="password"
              className="w-full bg-slate-50 border-transparent border-2 focus:border-indigo-500 focus:bg-white rounded-2xl px-5 py-3 text-slate-800 outline-none transition-all placeholder:text-slate-300"
              type="password"
              placeholder="••••••••"
              value={userdata.password}
              onChange={(e) =>
                setUserdata({ ...userdata, password: e.target.value })
              }
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            />
          </div>

          <button
            type="button"
            onClick={handleLogin}
            disabled={isLoading}
            className="w-full bg-slate-900 hover:bg-black disabled:bg-slate-300 text-white font-bold py-4 rounded-2xl transition-all shadow-lg active:scale-95 mt-4"
          >
            {isLoading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Signing in...</span>
              </div>
            ) : (
              "Sign In / Sign Up"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
