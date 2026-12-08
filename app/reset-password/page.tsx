"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function ResetPasswordPage() {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [validLink, setValidLink] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const hasProcessed = useRef(false);

    useEffect(() => {
        if (hasProcessed.current) return;

        hasProcessed.current = true;

        async function verifyRecoveryLink() {
            try {
                const params = new URLSearchParams(window.location.search);

                const code = params.get("code");
                const errorDescription = params.get("error_description");

                if (errorDescription) {
                    throw new Error(errorDescription);
                }

                if (code) {
                    const { error: exchangeError } =
                        await supabase.auth.exchangeCodeForSession(code);

                    if (exchangeError) {
                        throw exchangeError;
                    }
                }

                const { data, error: sessionError } =
                    await supabase.auth.getSession();

                if (sessionError || !data.session) {
                    throw new Error(
                        "Your password reset link is invalid or has expired. Please request a new one."
                    );
                }

                setValidLink(true);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to verify your password reset link."
                );
            } finally {
                setLoading(false);
            }
        }

        verifyRecoveryLink();
    }, []);

    async function handlePasswordUpdate(
        e: React.FormEvent<HTMLFormElement>
    ) {
        e.preventDefault();

        setError("");
        setMessage("");

        if (password.length < 8) {
            setError("Your password must contain at least 8 characters.");
            return;
        }

        if (
            !/[A-Z]/.test(password) ||
            !/[a-z]/.test(password) ||
            !/[0-9]/.test(password)
        ) {
            setError(
                "Use at least one uppercase letter, one lowercase letter and one number."
            );
            return;
        }

        if (password !== confirmPassword) {
            setError("Your passwords do not match.");
            return;
        }

        setSaving(true);

        try {
            const { error: updateError } =
                await supabase.auth.updateUser({
                    password,
                });

            if (updateError) {
                setError(updateError.message);
                return;
            }

            setMessage(
                "Your password has been updated successfully. You can now log in with your new password."
            );

            setPassword("");
            setConfirmPassword("");
            setValidLink(false);

            await supabase.auth.signOut();
        } catch {
            setError(
                "Something went wrong while updating your password. Please try again."
            );
        } finally {
            setSaving(false);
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
                        Reset Password
                    </h1>

                    <p className="mt-2 text-sm leading-6 text-[#64748B]">
                        Create a new secure password for your Win HealthTrack
                        account.
                    </p>
                </div>

                {loading ? (
                    <p className="mt-8 text-center text-sm text-[#64748B]">
                        Verifying your password reset link...
                    </p>
                ) : validLink ? (
                    <form onSubmit={handlePasswordUpdate} className="mt-8">
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-[#0B2559]">
                                New Password
                            </label>

                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-[#0B2559] outline-none transition placeholder:text-slate-400 focus:border-[#123B8C] focus:ring-4 focus:ring-[#EAF2FF]"
                                placeholder="Enter your new password"
                                autoComplete="new-password"
                                required
                            />
                        </div>

                        <div className="mt-5">
                            <label className="mb-2 block text-sm font-semibold text-[#0B2559]">
                                Confirm New Password
                            </label>

                            <input
                                type={showPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) =>
                                    setConfirmPassword(e.target.value)
                                }
                                className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-[#0B2559] outline-none transition placeholder:text-slate-400 focus:border-[#123B8C] focus:ring-4 focus:ring-[#EAF2FF]"
                                placeholder="Confirm your new password"
                                autoComplete="new-password"
                                required
                            />
                        </div>

                        <label className="mt-4 flex items-center gap-2 text-sm text-[#64748B]">
                            <input
                                type="checkbox"
                                checked={showPassword}
                                onChange={(e) =>
                                    setShowPassword(e.target.checked)
                                }
                                className="h-4 w-4 accent-[#123B8C]"
                            />
                            Show passwords
                        </label>

                        {error && (
                            <p
                                role="alert"
                                className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-sm font-medium leading-5 text-red-600"
                            >
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={saving}
                            className="mt-6 w-full rounded-xl bg-[#123B8C] px-5 py-3.5 font-bold text-white shadow-md transition hover:bg-[#0B2559] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving
                                ? "Updating Password..."
                                : "Update Password"}
                        </button>
                    </form>
                ) : (
                    <div className="mt-8">
                        {error && (
                            <p
                                role="alert"
                                className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm leading-5 text-red-600"
                            >
                                {error}
                            </p>
                        )}
                    </div>
                )}

                {message && (
                    <p
                        role="status"
                        className="mt-5 rounded-xl border border-green-100 bg-green-50 p-3 text-sm leading-5 text-green-700"
                    >
                        {message}
                    </p>
                )}

                {!loading && (!validLink || message) && (
                    <p className="mt-7 text-center text-sm text-[#64748B]">
                        <Link
                            href="/login"
                            className="font-bold text-[#123B8C] hover:underline"
                        >
                            Go to Login
                        </Link>
                    </p>
                )}
            </div>
        </main>
    );
}



<h1>

    {error && (
                            <p
                                role="alert"
                                className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-sm font-medium leading-5 text-red-600"
                            >
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={saving}
                            className="mt-6 w-full rounded-xl bg-[#123B8C] px-5 py-3.5 font-bold text-white shadow-md transition hover:bg-[#0B2559] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving
                                ? "Updating Password..."
                                : "Update Password"}
                        </button>
                    </form>
                ) : (
                    <div className="mt-8">
                        {error && (
                            <p
                                role="alert"
                                className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm leading-5 text-red-600"
                            >
                                {error}
                            </p>
                        )}
                    </div>
                )}

                {message && (
                    <p
                        role="status"
                        className="mt-5 rounded-xl border border-green-100 bg-green-50 p-3 text-sm leading-5 text-green-700"
                    >
                        {message}
                    </p>
                )}

{
    !loading && (!validLink || message) && (
        <p className="mt-7 text-center text-sm text-[#64748B]">
            <Link
                href="/login"
                className="font-bold text-[#123B8C] hover:underline"
            >
                Go to Login
            </Link>
        </p>
    ); </h1> 