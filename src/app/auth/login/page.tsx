"use client"

import { useState } from "react"
import { useRouter } from "next/router"
import Toast from "@/components/Toast"
interface ToastState {
    message: string;
    type: "success" | "error";
}

export default function Login() {
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [toast, setToast] = useState<ToastState | null>(null);
    const [loading, setLoading] = useState(false);
    async function handleLogin(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        const router = useRouter();
        try {
            const res = await fetch('/api/login', {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "เกิดข้อผิดพลาด");
            }
            router.push("/");
            setToast({ message: "login สำเร็จ", type: "success" });

        } catch (err: any) {
            const message =
                err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการ login";
            setToast({ message, type: "error" })
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="page-container center-screen">
            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}

            <div className="card" style={{ width: '100%', maxWidth: '400px', margin: '0 auto' }}>
                <div className="hero-header" style={{ marginBottom: '2rem' }}>
                    <h1 className="hero-title">Login</h1>
                    <p className="hero-subtitle">เข้าสู่ระบบ Dashboard</p>
                </div>

                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div>
                        <label className="card-label">Username</label>
                        <input
                            type="text"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="กรอกชื่อผู้ใช้งาน"
                            className="input"
                            required
                        />
                    </div>

                    <div>
                        <label className="card-label">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="กรอกรหัสผ่าน"
                            className="input"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading || !email || !password}
                        className={`btn btn-capture ${loading ? 'btn-disabled' : ''}`}
                        style={{ marginTop: '1rem' }}
                    >
                        {loading ? <span className="btn-spinner">กำลังเข้าสู่ระบบ...</span> : "เข้าสู่ระบบ"}
                    </button>
                </form>
            </div>
        </main>
    )
}