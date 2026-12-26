
  'use client';

  import { useState, useEffect } from "react";
  import { useRouter } from "next/navigation";
  import Image from "next/image";
  import apiClient from "@/lib/api/apiClient";

  const SignIn = () => {
    const router = useRouter();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [checkingSession, setCheckingSession] = useState(true);

    useEffect(() => {
      let active = true;

      const checkSession = async () => {
        try {
          const response = await apiClient.get("/auth/session");

          if (active && response.data.authenticated) {
            router.replace("/Companies");
            return;
          }
        } catch {
          // No valid session. Stay on the login page.
        } finally {
          if (active) {
            setCheckingSession(false);
          }
        }
      };

      checkSession();

      return () => {
        active = false;
      };
    }, [router]);

    const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      if (loading) return;

      setError(null);
      setLoading(true);

      try {
        await apiClient.post("/auth/login", {
          username,
          password,
        });

        setPassword("");
        router.replace("/Companies");
      } catch (err: any) {
        if (err.response?.status === 401) {
          setError("Invalid username or password.");
        } else {
          setError(
            err.response?.data?.message ||
            "Unable to connect to the server. Please try again."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    if (checkingSession) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-white">
          <p className="text-gray-500">Checking session...</p>
        </div>
      );
    }

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white">
        <div className="mb-6">
          <Image
            src="/webbuild/images/logo.jpg"
            alt="Logo"
            width={200}
            height={200}
            priority
          />
        </div>

        <form onSubmit={handleSignIn} className="flex flex-col items-center">
          <input
            type="text"
            autoComplete="username"
            className="mb-4 h-12 w-80 rounded-lg border border-gray-400 bg-gray-200 px-4"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <input
            type="password"
            autoComplete="current-password"
            className="mb-4 h-12 w-80 rounded-lg border border-gray-400 bg-gray-200 px-4"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <p className="mb-4 text-sm text-red-500">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="h-12 w-80 rounded-lg bg-purple-600 font-bold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="mt-10 text-lg font-semibold">Yes, We CAN!</p>
      </div>
    );
  };

  export default SignIn;
