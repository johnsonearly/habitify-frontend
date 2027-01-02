import React, { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import TransitionLink from "../layout/TransitionLink";
import GoogleButton from "../components/auth/GoogleButton";
import { useAuthStore } from "../store/useAuthStore";
import { afterSignIn } from "../utils/nextPage";

const inputClass =
  "h-11 w-full rounded-lg border border-zinc-200 px-3.5 text-base sm:text-sm bg-zinc-50/50 outline-none transition focus:border-zinc-900 focus:bg-white";

const SignInPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginUser, isLoading } = useAuthStore();

  const [formData, setFormData] = useState({ username: "", password: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const result = await loginUser(formData);

    if (result.success) {
      const { to, planWaiting } = afterSignIn();
      toast.success(planWaiting ? "Welcome back! Your plan is ready to save." : "Welcome back!");
      navigate(to);
    } else {
      toast.error(useAuthStore.getState().error || "Sign in failed.");
    }
  };

  return (
    <div className="min-h-screen bg-white text-zinc-900 antialiased">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* LEFT SIDE */}
        <div className="hidden lg:flex flex-col justify-between p-16 bg-zinc-50 border-r border-zinc-100">
          <div className="flex-shrink-0">
            <TransitionLink to="/" className="text-xl font-bold">
              <span className="text-black">Squad</span>
              <span className="text-green-600">Up</span>
            </TransitionLink>
          </div>

          <div className="max-w-md my-auto space-y-6">
            <p className="text-3xl font-medium tracking-tight text-zinc-900 leading-tight">
              Build better habits. Keep showing up.
            </p>
            <div className="h-px w-12 bg-zinc-300" />
            <p className="text-sm text-zinc-500">
              However last week went, today is a good day to carry on.
            </p>
          </div>

          <div>
            <p className="max-w-xs text-xs text-zinc-400 leading-relaxed">
              Your habits are private. Sharing with other people is always your choice.
            </p>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="flex flex-col justify-center px-6 py-12 lg:px-16">
          <div className="mx-auto w-full max-w-sm">
            <div className="mb-8">
              <h2 className="text-2xl font-bold tracking-tight text-zinc-900">Welcome back</h2>
              <p className="mt-2 text-sm text-zinc-500">Pick up where you left off.</p>
            </div>

            <GoogleButton />

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="username" className="mb-1.5 block text-xs font-medium text-zinc-500">
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  name="username"
                  required
                  autoComplete="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="johndoe"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-zinc-500">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  name="password"
                  required
                  autoComplete="current-password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={inputClass}
                />
                <TransitionLink to="/forgot-password" className="mt-1 inline-flex min-h-9 items-center text-xs font-semibold text-green-700 hover:underline">
                  Forgot your password?
                </TransitionLink>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="h-11 w-full mt-2 rounded-lg bg-green-600 font-medium text-sm text-white transition hover:bg-green-700 active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center"
              >
                {isLoading ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <p className="mt-8 text-center text-xs text-zinc-500">
              New to SquadUp?{" "}
              <TransitionLink to="/get-started" className="font-semibold text-green-600 hover:underline">
                Create an account
              </TransitionLink>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignInPage;
