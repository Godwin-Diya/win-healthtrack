"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function AuthCallbackPage() {
    const [message, setMessage] = useState("Verifying your email address...");
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(true);
    const hasProcessed = useRef(false);

    useEffect(() => {
        if (hasProcessed.current) return;

        hasProcessed.current = true;

        async function verifyEmail() {
            try {
                const params = new URLSearchParams(window.location.search);

                const code = params.get("code");
                const errorDescription = params.get("error_description");

                if (errorDescription) {
                    throw new Error(errorDescription);
                }

                if (!code) {
                    throw new Error(
                        "The confirmation link is invalid or has expired. Please request a new confirmation email."
                    );
                }

                const { error } =
                    await supabase.auth.exchangeCodeForSession(code);

                if (error) {
                    throw error;
                }

                setSuccess(true);
                setMessage(
                    "Your email address has been successfully verified. You can now log in to your account."
                );
            } catch (error) {
                setSuccess(false);
                setMessage(
                    error instanceof Error
                        ? error.message
                        : "Email verification failed. Please try again."
                );
            } finally {
                setLoading(false);
            }
        }

        verifyEmail();
    }, []);

    return (
        <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-10">
            <div className="w-full max-w-md rounded-3xl border border-blue-100 bg-white p-8 text-center shadow-lg">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF2FF] text-3xl">
                    {loading ? "⏳" : success ? "✅" : "⚠️"}
                </div>

                <h1 className="mt-5 text-2xl font-bold text-[#0B2559]">
                    {loading
                        ? "Verifying Your Email"
                        : success
                        ? "Email Verified!"
                        : "Verification Failed"}
                </h1>

                <p
                    className={`mt-3 text-sm leading-6 ${
                        success ? "text-green-700" : "text-[#64748B]"
                    }`}
                    role="status"
                >
                    {message}
                </p>

                {!loading && (
                    <Link
                        href="/login"
                        className="mt-7 inline-block w-full rounded-xl bg-[#123B8C] px-5 py-3.5 font-bold text-white shadow-md transition hover:bg-[#0B2559]"
                    >
                        Go to Login
                    </Link>
                )}
            </div>
        </main>
    );
}
