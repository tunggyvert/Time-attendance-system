"use client"
import { useState } from "react";
import { useRouter } from "next/router";
import Toast from "@/components/Toast";
import { ReactFormState } from "react-dom/client";

interface ToastState {
    message: string;
    type: "success" | "error";
}

export default function Register() {
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [confirmpassword, setConfirmpassword] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState<ToastState | null>(null);

    async function handleRegister(e: React.FormEvent) {
        e.preventDefault();
        const router = useRouter();
        setLoading(true);
        try {
            const res = await fetch('/api/register', {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: email,
                    password: password,
                    confirmpassword: confirmpassword
                })
            })
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "เกิดข้อผิดพลาด");
            }

            router.push("/auth/login");
            setToast({ message: "register สำเร็จ", type: "success" })
        } catch (err: any) {
            const message =
                err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการ Register"
            setToast({ message, type: "error" })
        } finally {
            setLoading(false)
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
                    <h1 className="hero-title">Register</h1>
                    <p className="hero-subtitle">ลงทะเบียนบัญชีผู้ใช้</p>
                </div>

                <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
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

                    <div>
                        <label className="card-label">Confirm Password</label>
                        <input
                            type="password"
                            value={confirmpassword}
                            onChange={(e) => setConfirmpassword(e.target.value)}
                            placeholder="ยืนยันรหัสผ่าน"
                            className="input"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading || !email || !password || !confirmpassword}
                        className={`btn btn-capture ${loading ? 'btn-disabled' : ''}`}
                        style={{ marginTop: '1rem' }}
                    >
                        {loading ? <span className="btn-spinner">กำลังลงทะเบียน...</span> : "ลงทะเบียน"}
                    </button>
                </form>
            </div>

        </main>
    )
}