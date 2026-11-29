
"use client";

import { useEffect, useState } from "react";

type ApiResponse = {
  success: boolean;
  message: string;
};

export default function Home() {
  const [status, setStatus] = useState("Checking server...");
  const [error, setError] = useState("");

  useEffect(() => {
    async function checkServer() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/health`
        );

        if (!response.ok) {
          throw new Error("Server request failed");
        }

        const data: ApiResponse = await response.json();

        setStatus(data.message);
      } catch {
        setError(
          "Unable to connect to the backend server."
        );
      }
    }

    checkServer();
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-6 text-center">
      <h1 className="text-4xl font-bold text-slate-900">
        MentorLagbe
      </h1>

      <p className="text-slate-600">
        Smart Tuition & Mentorship Platform
      </p>

      {error ? (
        <p className="text-red-600">{error}</p>
      ) : (
        <p className="text-green-700">{status}</p>
      )}
    </main>
  );
}
