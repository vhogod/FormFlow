"use client"; // This tells Next.js: "This component uses browser features (state, events)"

import { useState, useRef, FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import type { ApiResponse, ResultData } from "@/types";

//  Form field errors

interface FormErrors {
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  file?: string;
  server?: string;
}

export default function UploadPage() {
  const router = useRouter();

  // STATE
  // useState is how React "remembers" values between re-renders.
  // When you call setState, React re-renders the component with the new value.
  const [firstName, setFirstName] = useState<string>("");
  const [lastName, setLastName] = useState<string>("");
  const [dateOfBirth, setDateOfBirth] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [dragOver, setDragOver] = useState<boolean>(false);

  // useRef gives us direct access to a DOM element (the hidden file input)
  const fileInputRef = useRef<HTMLInputElement>(null);

  // CLIENT-SIDE VALIDATION
  // We validate on the frontend too, for instant user feedback (no server round-trip needed).
  function validateForm(): FormErrors {
    const newErrors: FormErrors = {};

    if (!firstName.trim()) {
      newErrors.firstName = "First name is required.";
    } else if (firstName.trim().length < 2) {
      newErrors.firstName = "First name must be at least 2 characters.";
    } else if (!/^[a-zA-Z\s'-]+$/.test(firstName.trim())) {
      newErrors.firstName =
        "Only letters, spaces, hyphens, and apostrophes allowed.";
    }

    if (!lastName.trim()) {
      newErrors.lastName = "Last name is required.";
    } else if (lastName.trim().length < 2) {
      newErrors.lastName = "Last name must be at least 2 characters.";
    } else if (!/^[a-zA-Z\s'-]+$/.test(lastName.trim())) {
      newErrors.lastName =
        "Only letters, spaces, hyphens, and apostrophes allowed.";
    }

    if (!dateOfBirth) {
      newErrors.dateOfBirth = "Date of birth is required.";
    } else if (new Date(dateOfBirth) > new Date()) {
      newErrors.dateOfBirth = "Date of birth cannot be in the future.";
    }

    if (!file) {
      newErrors.file = "Please upload a file.";
    }

    return newErrors;
  }

  // FILE HANDLING
  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null;
    setFile(selected);
    if (selected) {
      // Clear any existing file error when a file is chosen
      setErrors((prev) => ({ ...prev, file: undefined }));
    }
  }

  // Drag and drop handlers
  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) {
      setFile(dropped);
      setErrors((prev) => ({ ...prev, file: undefined }));
    }
  }

  // FORM SUBMISSION
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); // Prevents the default browser form submission (page reload)

    // Run client-side validation first
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return; // Stop here — don't call the server if the form is invalid
    }

    setIsLoading(true);
    setErrors({});

    try {
      // FormData is a built-in browser API for sending files + text in one request.
      // It creates a "multipart/form-data" body — the standard way to upload files over HTTP.
      const formData = new FormData();
      formData.append("firstName", firstName.trim());
      formData.append("lastName", lastName.trim());
      formData.append("dateOfBirth", dateOfBirth);
      formData.append("file", file!); // The file object itself

      // fetch() sends the HTTP request to our Express backend
      const response = await fetch("http://localhost:4000/api/upload", {
        method: "POST",
        body: formData,
        //  Do NOT set Content-Type header manually when using FormData.
        // fetch sets it automatically to "multipart/form-data" with the correct boundary.
      });

      // Parse the JSON response body
      const result: ApiResponse = await response.json();

      if (!result.success) {
        // Server returned validation errors
        setErrors({ server: result.errors.join(" ") });
        return;
      }

      // ✅ SUCCESS: Store results and navigate to the results page
      // sessionStorage persists data for the duration of the browser session.
      // We use it to pass data between the upload page and the results page.
      const resultData: ResultData = result.data;
      sessionStorage.setItem("resultData", JSON.stringify(resultData));
      router.push("/results");
    } catch (err) {
      // This catches network errors (e.g., backend is not running)
      setErrors({
        server: "Could not connect to the server. Is the backend running?",
      });
    } finally {
      // `finally` always runs, whether there was an error or not
      setIsLoading(false);
    }
  }

  // RENDER
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl mb-4 shadow-lg">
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
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">
            Document Processor
          </h1>
          <p className="mt-2 text-gray-500">
            Upload a file and we'll extract the text for you
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Server-level error banner */}
          {errors.server && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <svg
                className="w-5 h-5 text-red-500 mt-0.5 shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
                  clipRule="evenodd"
                />
              </svg>
              <p className="text-sm text-red-700">{errors.server}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* First Name */}
            <div>
              <label
                className="block text-sm font-medium text-gray-700 mb-1.5"
                htmlFor="firstName"
              >
                First Name
              </label>
              <input
                id="firstName"
                type="text"
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  if (errors.firstName)
                    setErrors((p) => ({ ...p, firstName: undefined }));
                }}
                placeholder="e.g. John"
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                  errors.firstName
                    ? "border-red-400 bg-red-50"
                    : "border-gray-300 bg-white"
                }`}
              />
              {errors.firstName && (
                <p className="mt-1.5 text-xs text-red-600">
                  {errors.firstName}
                </p>
              )}
            </div>

            {/* Last Name */}
            <div>
              <label
                className="block text-sm font-medium text-gray-700 mb-1.5"
                htmlFor="lastName"
              >
                Last Name
              </label>
              <input
                id="lastName"
                type="text"
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  if (errors.lastName)
                    setErrors((p) => ({ ...p, lastName: undefined }));
                }}
                placeholder="e.g. Doe"
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                  errors.lastName
                    ? "border-red-400 bg-red-50"
                    : "border-gray-300 bg-white"
                }`}
              />
              {errors.lastName && (
                <p className="mt-1.5 text-xs text-red-600">{errors.lastName}</p>
              )}
            </div>

            {/* Date of Birth */}
            <div>
              <label
                className="block text-sm font-medium text-gray-700 mb-1.5"
                htmlFor="dob"
              >
                Date of Birth
              </label>
              <input
                id="dob"
                type="date"
                value={dateOfBirth}
                max={new Date().toISOString().split("T")[0]} // Can't select future dates
                onChange={(e) => {
                  setDateOfBirth(e.target.value);
                  if (errors.dateOfBirth)
                    setErrors((p) => ({ ...p, dateOfBirth: undefined }));
                }}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                  errors.dateOfBirth
                    ? "border-red-400 bg-red-50"
                    : "border-gray-300 bg-white"
                }`}
              />
              {errors.dateOfBirth && (
                <p className="mt-1.5 text-xs text-red-600">
                  {errors.dateOfBirth}
                </p>
              )}
            </div>

            {/* File Upload — Drag & Drop Zone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Document (PDF or Image)
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                className={`relative cursor-pointer rounded-lg border-2 border-dashed p-6 text-center transition-colors ${
                  dragOver
                    ? "border-indigo-400 bg-indigo-50"
                    : errors.file
                      ? "border-red-400 bg-red-50"
                      : "border-gray-300 bg-gray-50 hover:border-indigo-400 hover:bg-indigo-50"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,image/*"
                  onChange={handleFileChange}
                  className="hidden" // Hidden — we trigger it via the div's onClick
                />
                {file ? (
                  // Show selected file info
                  <div className="flex items-center justify-center gap-2">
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
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span className="text-sm font-medium text-indigo-700 truncate max-w-xs">
                      {file.name}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                        if (fileInputRef.current)
                          fileInputRef.current.value = "";
                      }}
                      className="ml-1 text-gray-400 hover:text-red-500"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  // Upload prompt
                  <div>
                    <svg
                      className="mx-auto w-10 h-10 text-gray-400 mb-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                      />
                    </svg>
                    <p className="text-sm text-gray-600">
                      <span className="font-medium text-indigo-600">
                        Click to upload
                      </span>{" "}
                      or drag and drop
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      PDF, PNG, JPG, WEBP up to 10MB
                    </p>
                  </div>
                )}
              </div>
              {errors.file && (
                <p className="mt-1.5 text-xs text-red-600">{errors.file}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors shadow-sm flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  {/* Spinning loader icon */}
                  <svg
                    className="animate-spin h-4 w-4 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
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
                  Processing...
                </>
              ) : (
                "Process Document →"
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
