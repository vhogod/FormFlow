"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { ResultData } from "@/types";

export default function ResultsPage() {
  const router = useRouter();
  const [data, setData] = useState<ResultData | null>(null);

  useEffect(() => {
    // useEffect runs after the component mounts (appears on screen).
    // We read the result data that the upload page stored in sessionStorage.
    const stored = sessionStorage.getItem("resultData");

    if (!stored) {
      // If there's no data (e.g., user navigated here directly), send them back
      router.replace("/");
      return;
    }

    try {
      setData(JSON.parse(stored) as ResultData);
    } catch {
      router.replace("/");
    }
  }, [router]);

  // Show a loading state while the useEffect runs
  if (!data) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="flex items-center gap-3 text-indigo-600">
          <svg className="animate-spin h-6 w-6" fill="none" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          <span className="font-medium">Loading results...</span>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 flex items-start justify-center pt-12">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500 rounded-2xl mb-4 shadow-lg">
            <svg
              className="w-8 h-8 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">
            Processing Complete
          </h1>
          <p className="mt-2 text-gray-500">Here are your extracted results</p>
        </div>

        <div className="space-y-4">
          {/* Stat Cards Row */}
          <div className="grid grid-cols-2 gap-4">
            {/* Full Name Card */}
            <div className="bg-white rounded-2xl shadow-md p-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-indigo-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </div>
                <p className="text-sm font-medium text-gray-500">Full Name</p>
              </div>
              <p className="text-xl font-bold text-gray-900 truncate">
                {data.fullName}
              </p>
            </div>

            {/* Age Card */}
            <div className="bg-white rounded-2xl shadow-md p-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 bg-purple-100 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-purple-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <p className="text-sm font-medium text-gray-500">Age</p>
              </div>
              <p className="text-xl font-bold text-gray-900">
                {data.age}{" "}
                <span className="text-base font-normal text-gray-400">
                  years old
                </span>
              </p>
            </div>
          </div>

          {/* Extracted Text Card */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 bg-amber-100 rounded-lg flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-amber-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Raw Extracted Text
                </p>
                <p className="text-xs text-gray-400">
                  Extracted via OCR / PDF parser
                </p>
              </div>
            </div>
            {/* Scrollable pre-formatted text box */}
            <pre className="bg-gray-50 rounded-lg p-4 text-sm text-gray-700 whitespace-pre-wrap break-words max-h-72 overflow-y-auto font-mono leading-relaxed border border-gray-100">
              {data.rawText}
            </pre>
          </div>

          {/* Process Another Button */}
          <button
            onClick={() => {
              sessionStorage.removeItem("resultData"); // Clean up
              router.push("/");
            }}
            className="w-full py-3 px-4 bg-white hover:bg-gray-50 text-indigo-600 font-semibold rounded-xl transition-colors shadow-md border border-gray-200 flex items-center justify-center gap-2"
          >
            ← Process Another Document
          </button>
        </div>
      </div>
    </main>
  );
}
