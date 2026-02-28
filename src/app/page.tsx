"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, UserPlus, Fingerprint, ShieldCheck } from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const [sessionUser, setSessionUser] = useState<string | null>(null);
  const [sessionRole, setSessionRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const email = localStorage.getItem("userEmail");
    const role = localStorage.getItem("userRole");

    if (email) {
      setSessionUser(email);
      setSessionRole(role);
    }
    setLoading(false);
  }, []);

  return (
    <main className="page-container center-screen">
      <div className="auth-wrapper" style={{ maxWidth: '600px', textAlign: 'center' }}>
        <div className="auth-logo">
          <Fingerprint size={56} strokeWidth={1.2} style={{ color: 'var(--accent-light)', marginBottom: '1rem' }} />
          <h1 className="hero-title" style={{ justifyContent: 'center', marginBottom: '1rem', fontSize: '2.5rem' }}>
            Time Attendance
          </h1>
          <p className="hero-subtitle" style={{ fontSize: '1.1rem', maxWidth: '400px', margin: '0 auto 2rem' }}>
            ระบบลงเวลาปฏิบัติงานด้วย Face Scan และ GPS Check-in
          </p>
        </div>

        {loading ? (
          <div className="spinner" style={{ margin: '0 auto' }}></div>
        ) : sessionUser ? (
          <div className="card" style={{ width: '100%' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>ยินดีต้อนรับกลับมา</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{sessionUser}</p>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button
                onClick={() => router.push(sessionRole === "admin" ? "/admin" : "/dashboard")}
                className="btn btn-capture"
                style={{ width: 'auto', padding: '0.8rem 2rem' }}
              >
                {sessionRole === "admin" ? (
                  <><ShieldCheck size={18} /> ไปที่ Admin Dashboard</>
                ) : (
                  <><Fingerprint size={18} /> ไปที่หน้าลงเวลา</>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="card" style={{ width: '100%', padding: '2.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 600 }}>
              กรุณาเข้าสู่ระบบเพื่อใช้งาน
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '300px', margin: '0 auto' }}>
              <Link href="/auth/login" className="btn btn-capture" style={{ width: '100%', justifyContent: 'center' }}>
                <LogIn size={18} /> เข้าสู่ระบบ
              </Link>
              <Link href="/auth/register" className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', padding: '0.8rem' }}>
                <UserPlus size={18} /> สมัครสมาชิก
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
