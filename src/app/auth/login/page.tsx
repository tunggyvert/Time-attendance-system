"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Toast from "@/components/Toast"
import { Clock } from "lucide-react"

interface ToastState {
    message: string;
    type: "success" | "error";
}

export default function Login() {
    const router = useRouter()
    const [email, setEmail] = useState<string>("")
    const [password, setPassword] = useState<string>("")
    const [toast, setToast] = useState<ToastState | null>(null)
    const [loading, setLoading] = useState(false)

    async function handleLogin(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)
        try {
            const res = await fetch('/api/login', {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.error || "เกิดข้อผิดพลาด")
            }

            // Save variables for dashboard guards
            localStorage.setItem("session", data.session.access_token)
            localStorage.setItem("userEmail", data.user.email)
            localStorage.setItem("userRole", data.role)

            setToast({ message: "เข้าสู่ระบบสำเร็จ!", type: "success" })

            // Redirect based on role
            if (data.role === "admin") {
                router.push("/admin")
            } else {
                router.push("/dashboard")
            }

        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการเข้าสู่ระบบ"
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

            <div className="auth-wrapper">
                <div className="auth-logo">
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
                        <Clock size={40} className="hero-icon-svg" strokeWidth={1.5} style={{ color: 'var(--accent-light)' }} />
                    </div>
                    <h1 className="hero-title" style={{ margin: '0.5rem 0 0.25rem' }}>Time Attendance</h1>
                    <p className="hero-subtitle">Face Scan + GPS Check-in System</p>
                </div>

                <div className="card" style={{ width: '100%', maxWidth: '420px' }}>
                    <div style={{ marginBottom: '1.75rem' }}>
                        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                            เข้าสู่ระบบ
                        </h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                            กรอกข้อมูลเพื่อเข้าใช้งานระบบ
                        </p>
                    </div>

                    <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <div>
                            <label className="card-label">อีเมล</label>
                            <input
                                id="login-email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="example@email.com"
                                className="input"
                                required
                                autoComplete="email"
                            />
                        </div>

                        <div>
                            <label className="card-label">รหัสผ่าน</label>
                            <input
                                id="login-password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="กรอกรหัสผ่าน"
                                className="input"
                                required
                                autoComplete="current-password"
                            />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '0.5rem' }}>
                            <button
                                id="login-submit"
                                type="submit"
                                disabled={loading || !email || !password}
                                className={`btn btn-capture ${loading ? 'btn-disabled' : ''}`}
                                style={{ width: '100%' }}
                            >
                                {loading
                                    ? <span className="btn-spinner">กำลังเข้าสู่ระบบ...</span>
                                    : "เข้าสู่ระบบ"}
                            </button>
                        </div>
                    </form>

                    <div style={{ marginTop: '1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                        ยังไม่มีบัญชี?{' '}
                        <Link href="/auth/register" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>
                            สมัครสมาชิก
                        </Link>
                    </div>
                </div>
            </div>
        </main>
    )
}