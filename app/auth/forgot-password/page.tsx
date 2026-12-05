"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handlePasswordReset(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        setMessage("");
        setError("");

        if (!email.trim()) {
            setError("Please enter your email address.");
            return;
        }

        setLoading(true);

        try {
            const { error: resetError } =
                await supabase.auth.resetPasswordForEmail(
                    email.trim().toLowerCase(),
                    {
                        redirectTo: `${window.location.origin}/reset-password`,
                    }
                );

            if (resetError) {
                setError(resetError.message);
                return;
            }

            setMessage(
                "If an account exists with this email address, you will receive a password reset link shortly. Please check your inbox and spam folder."
            );
        } catch {
            setError(
                "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-10 sm:px-6">
            <div className="w-full max-w-md rounded-3xl border border-blue-100 bg-white p-6 shadow-lg sm:p-8">
                <div className="text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF2FF] text-3xl">
                        🔐
                    </div>

                    <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#0B2559]">
                        Forgot Password?
                    </h1>

                    <p className="mt-2 text-sm leading-6 text-[#64748B]">
                        Enter the email address associated with your account.
                        We will send you a link to reset your password.
                    </p>
                </div>

                <form onSubmit={handlePasswordReset} className="mt-8">
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-[#0B2559]">
                            Email Address
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-[#0B2559] outline-none transition placeholder:text-slate-400 focus:border-[#123B8C] focus:ring-4 focus:ring-[#EAF2FF]"
                            placeholder="Enter your registered email"
                            autoComplete="email"
                            required
                        />
                    </div>

                    {error && (
                        <p
                            role="alert"
                            className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-sm font-medium leading-5 text-red-600"
                        >
                            {error}
                        </p>
                    )}

                    {message && (
                        <p
                            role="status"
                            className="mt-4 rounded-xl border border-green-100 bg-green-50 p-3 text-sm leading-5 text-green-700"
                        >
                            {message}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="mt-6 w-full rounded-xl bg-[#123B8C] px-5 py-3.5 font-bold text-white shadow-md transition hover:bg-[#0B2559] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading
                            ? "Sending Reset Link..."
                            : "Send Reset Link"}
                    </button>
                </form>

                <p className="mt-7 text-center text-sm text-[#64748B]">
                    Remember your password?{" "}
                    <Link
                        href="/login"
                        className="font-bold text-[#123B8C] hover:underline"
                    >
                        Back to Login
                    </Link>
                </p>
            </div>
        </main>
    );
}
