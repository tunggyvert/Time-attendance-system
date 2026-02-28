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

export default function Register() {
    const router = useRouter()
    const [fullName, setFullName] = useState<string>("")
    const [email, setEmail] = useState<string>("")
    const [password, setPassword] = useState<string>("")
    const [confirmPassword, setConfirmPassword] = useState<string>("")
    const [loading, setLoading] = useState(false)
    const [toast, setToast] = useState<ToastState | null>(null)

    async function handleRegister(e: React.FormEvent) {
        e.preventDefault()

        if (password !== confirmPassword) {
            setToast({ message: "รหัสผ่านไม่ตรงกัน", type: "error" })
            return
        }
        if (password.length < 6) {
            setToast({ message: "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร", type: "error" })
            return
        }

        setLoading(true)
        try {
            const res = await fetch('/api/register', {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password, confirmpassword: confirmPassword, fullName })
            })
            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.error || "เกิดข้อผิดพลาด")
            }

            setToast({ message: "สมัครสมาชิกสำเร็จ! กำลังไปหน้า Login...", type: "success" })
            setTimeout(() => router.push("/auth/login"), 2000)

        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการสมัครสมาชิก"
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
                    <p className="hero-subtitle">สมัครสมาชิกเพื่อใช้งานระบบ</p>
                </div>

                <div className="card" style={{ width: '100%', maxWidth: '420px' }}>
                    <div style={{ marginBottom: '1.75rem' }}>
                        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                            สมัครสมาชิก
                        </h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                            สร้างบัญชีเพื่อเริ่มใช้งานระบบลงเวลา
                        </p>
                    </div>

                    <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <div>
                            <label className="card-label">ชื่อ-นามสกุล</label>
                            <input
                                id="register-fullname"
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder="กรอกชื่อ-นามสกุล"
                                className="input"
                                required
                            />
                        </div>

                        <div>
                            <label className="card-label">อีเมล</label>
                            <input
                                id="register-email"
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
                                id="register-password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="อย่างน้อย 6 ตัวอักษร"
                                className="input"
                                required
                                autoComplete="new-password"
                            />
                        </div>

                        <div>
                            <label className="card-label">ยืนยันรหัสผ่าน</label>
                            <input
                                id="register-confirm-password"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="กรอกรหัสผ่านอีกครั้ง"
                                className="input"
                                required
                                autoComplete="new-password"
                            />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '0.5rem' }}>
                            <button
                                id="register-submit"
                                type="submit"
                                disabled={loading || !email || !password || !confirmPassword || !fullName}
                                className={`btn btn-capture ${loading ? 'btn-disabled' : ''}`}
                                style={{ width: '100%' }}
                            >
                                {loading
                                    ? <span className="btn-spinner">กำลังสมัครสมาชิก...</span>
                                    : "สมัครสมาชิก"}
                            </button>
                        </div>
                    </form>

                    <div style={{ marginTop: '1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                        มีบัญชีอยู่แล้ว?{' '}
                        <Link href="/auth/login" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>
                            เข้าสู่ระบบ
                        </Link>
                    </div>
                </div>
            </div>
        </main>
    )
}