"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const session = localStorage.getItem("session");
    const role = localStorage.getItem("userRole");

    if (!session) {
      router.replace("/auth/login");
    } else if (role === "admin") {
      router.replace("/admin");
    } else {
      router.replace("/dashboard");
    }
  }, [router]);

  // Show a simple loading spinner while redirecting
  return (
    <main className="page-container center-screen">
      <div className="spinner" />
    </main>
  );
}
