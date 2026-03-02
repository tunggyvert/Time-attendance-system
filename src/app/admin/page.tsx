"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    Users, CalendarDays, ClipboardList, Activity,
    Trash2, LogOut, CheckCircle2, ShieldCheck, Home
} from "lucide-react";

interface TimeLog {
    id: string;
    employee_name: string;
    timestamp: string;
    shift_type: string;
    latitude: number;
    longitude: number;
    photo_url: string;
    check_out_at: string | null;
    status: "checked_in" | "checked_out";
}

interface UserProfile {
    id: string;
    full_name: string;
    role: "admin" | "user";
    department: string;
    created_at: string;
    email?: string;
}

export default function AdminPage() {
    const router = useRouter();
    const [logs, setLogs] = useState<TimeLog[]>([]);
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [usersLoading, setUsersLoading] = useState(true);
    const [dateFilter, setDateFilter] = useState("");
    const [shiftFilter, setShiftFilter] = useState("");
    const [activeTab, setActiveTab] = useState<"logs" | "users" | "stats">("logs");
    const [authChecked, setAuthChecked] = useState(false);

    // ---- Auth guard: only admin can access ----
    useEffect(() => {
        const session = localStorage.getItem("session");
        const role = localStorage.getItem("userRole");
        if (!session || role !== "admin") {
            router.replace("/auth/login");
            return;
        }
        setAuthChecked(true);
    }, [router]);

    // Stats
    const todayLogs = logs.filter(
        (l) => new Date(l.timestamp).toDateString() === new Date().toDateString()
    );
    const checkedInNow = logs.filter((l) => l.status === "checked_in").length;
    const totalUsers = users.length;

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (dateFilter) params.set("date", dateFilter);
            if (shiftFilter) params.set("shift", shiftFilter);
            const res = await fetch(`/api/logs?${params.toString()}`);
            const data = await res.json();
            if (Array.isArray(data)) setLogs(data);
        } catch (err) {
            console.error("Fetch logs error:", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        setUsersLoading(true);
        try {
            const res = await fetch("/api/admin/users");
            const data = await res.json();
            if (Array.isArray(data)) setUsers(data);
        } catch (err) {
            console.error("Fetch users error:", err);
        } finally {
            setUsersLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
        fetchUsers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dateFilter, shiftFilter]);

    const handleDelete = async (id: string) => {
        if (!confirm("ต้องการลบข้อมูลนี้ใช่หรือไม่?")) return;
        try {
            const res = await fetch(`/api/admin/remove?id=${id}`, { method: "DELETE" });
            if (!res.ok) {
                const data = await res.json();
                alert(data.error || "ลบข้อมูลล้มเหลว");
                return;
            }
            fetchLogs();
        } catch (err) {
            console.error("Delete error:", err);
            alert("เกิดข้อผิดพลาดในการลบข้อมูล");
        }
    };

    const handleRoleChange = async (userId: string, newRole: "admin" | "user") => {
        try {
            const res = await fetch("/api/admin/set-role", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId, role: newRole }),
            });
            if (!res.ok) return alert("เปลี่ยน role ไม่สำเร็จ");
            fetchUsers();
        } catch {
            alert("เกิดข้อผิดพลาด");
        }
    };

    const formatDate = (ts: string) =>
        new Date(ts).toLocaleDateString("th-TH", {
            year: "numeric", month: "short", day: "numeric",
        });

    const formatTime = (ts: string) =>
        new Date(ts).toLocaleTimeString("th-TH", {
            hour: "2-digit", minute: "2-digit", second: "2-digit",
        });

    // Shift stats for the stats tab
    const shiftCounts = ["เช้า", "กลางวัน", "บ่าย", "เย็น"].map((shift) => ({
        name: shift,
        count: logs.filter((l) => l.shift_type === shift).length,
    }));

    if (!authChecked) {
        return (
            <main className="page-container center-screen">
                <div className="spinner" />
            </main>
        );
    }

    return (
        <main className="page-container">
            {/* Header */}
            <div className="admin-header">
                <div>
                    <h1 className="hero-title" style={{ justifyContent: "flex-start" }}>
                        <ShieldCheck size={28} strokeWidth={1.8} className="hero-icon-svg" />
                        Admin Dashboard
                    </h1>
                    <p className="hero-subtitle" style={{ textAlign: "left" }}>จัดการระบบลงเวลาทั้งหมด</p>
                </div>
                <div style={{ display: "flex", gap: "0.75rem" }}>
                    <Link href="/" className="btn btn-back" style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                        <Home size={14} /> หน้าแรก
                    </Link>
                    <Link href="/auth/login" className="btn btn-back" style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                        <LogOut size={14} /> ออกจากระบบ
                    </Link>
                </div>
            </div>

            {/* Stats Summary */}
            <div className="stats-grid">
                <div className="stat-card">
                    <Users size={24} strokeWidth={1.6} className="stat-icon-svg" />
                    <div>
                        <div className="stat-value">{totalUsers}</div>
                        <div className="stat-label">พนักงานทั้งหมด</div>
                    </div>
                </div>
                <div className="stat-card">
                    <CalendarDays size={24} strokeWidth={1.6} className="stat-icon-svg" />
                    <div>
                        <div className="stat-value">{todayLogs.length}</div>
                        <div className="stat-label">ลงเวลาวันนี้</div>
                    </div>
                </div>
                <div className="stat-card">
                    <Activity size={24} strokeWidth={1.6} className="stat-icon-svg" />
                    <div>
                        <div className="stat-value">{checkedInNow}</div>
                        <div className="stat-label">อยู่ในระบบตอนนี้</div>
                    </div>
                </div>
                <div className="stat-card">
                    <ClipboardList size={24} strokeWidth={1.6} className="stat-icon-svg" />
                    <div>
                        <div className="stat-value">{logs.length}</div>
                        <div className="stat-label">บันทึกทั้งหมด</div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="tab-bar">
                <button
                    id="admin-tab-logs"
                    className={`tab-btn ${activeTab === "logs" ? "tab-active" : ""}`}
                    onClick={() => setActiveTab("logs")}
                >
                    <ClipboardList size={15} style={{ display: "inline", marginRight: "0.35rem", verticalAlign: "middle" }} />
                    ประวัติลงเวลา
                </button>
                <button
                    id="admin-tab-users"
                    className={`tab-btn ${activeTab === "users" ? "tab-active" : ""}`}
                    onClick={() => setActiveTab("users")}
                >
                    <Users size={15} style={{ display: "inline", marginRight: "0.35rem", verticalAlign: "middle" }} />
                    จัดการผู้ใช้
                </button>
                <button
                    id="admin-tab-stats"
                    className={`tab-btn ${activeTab === "stats" ? "tab-active" : ""}`}
                    onClick={() => setActiveTab("stats")}
                >
                    <Activity size={15} style={{ display: "inline", marginRight: "0.35rem", verticalAlign: "middle" }} />
                    สถิติ
                </button>
            </div>

            {/* TAB: LOGS  */}
            {activeTab === "logs" && (
                <>
                    {/* Filters */}
                    <div className="filter-bar">
                        <div className="filter-group">
                            <label className="filter-label">กรองตามวันที่</label>
                            <input
                                type="date"
                                value={dateFilter}
                                onChange={(e) => setDateFilter(e.target.value)}
                                className="input filter-input"
                            />
                        </div>
                        <div className="filter-group">
                            <label className="filter-label">กรองตามกะ</label>
                            <select
                                value={shiftFilter}
                                onChange={(e) => setShiftFilter(e.target.value)}
                                className="input filter-input"
                            >
                                <option value="">ทั้งหมด</option>
                                <option value="เช้า">เช้า</option>
                                <option value="กลางวัน">กลางวัน</option>
                                <option value="บ่าย">บ่าย</option>
                                <option value="เย็น">เย็น</option>
                            </select>
                        </div>
                        <div className="filter-group">
                            <span className="log-count">{logs.length} รายการ</span>
                        </div>
                    </div>

                    {loading ? (
                        <div className="loading-state">
                            <div className="spinner" />
                            <p>กำลังโหลดข้อมูล...</p>
                        </div>
                    ) : logs.length === 0 ? (
                        <div className="empty-state">
                            <ClipboardList size={48} strokeWidth={1} style={{ opacity: 0.3 }} />
                            <p>ยังไม่มีข้อมูลการลงเวลา</p>
                        </div>
                    ) : (
                        <>
                            {/* Desktop Table */}
                            <div className="table-wrapper">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>รูปภาพ</th>
                                            <th>ชื่อพนักงาน</th>
                                            <th>วันที่</th>
                                            <th>Check-in</th>
                                            <th>กะ</th>
                                            <th>สถานะ</th>
                                            <th>พิกัด GPS</th>
                                            <th>จัดการ</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {logs.map((log) => (
                                            <tr key={log.id}>
                                                <td>
                                                    <img src={log.photo_url} alt={log.employee_name} className="table-photo" />
                                                </td>
                                                <td className="table-name">{log.employee_name}</td>
                                                <td>{formatDate(log.timestamp)}</td>
                                                <td>{formatTime(log.timestamp)}</td>
                                                <td><span className="shift-badge">{log.shift_type}</span></td>
                                                <td>
                                                    <span className={`status-badge status-checkedin`}>
                                                        <CheckCircle2 size={12} style={{ display: "inline", marginRight: "0.25rem", verticalAlign: "middle" }} />
                                                        In
                                                    </span>
                                                </td>
                                                <td className="table-gps">
                                                    {log.latitude.toFixed(4)}, {log.longitude.toFixed(4)}
                                                </td>
                                                <td>
                                                    <button
                                                        className="btn-delete"
                                                        onClick={() => handleDelete(log.id)}
                                                    >
                                                        <Trash2 size={14} />
                                                        ลบ
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile Cards */}
                            <div className="mobile-cards">
                                {logs.map((log) => (
                                    <div key={log.id} className="log-card">
                                        <div className="log-card-header">
                                            <img src={log.photo_url} alt={log.employee_name} className="log-card-photo" />
                                            <div>
                                                <h3 className="log-card-name">{log.employee_name}</h3>
                                                <span className="shift-badge">{log.shift_type}</span>
                                            </div>
                                        </div>
                                        <div className="log-card-details">
                                            <div><CalendarDays size={12} style={{ display: "inline", marginRight: "0.25rem", verticalAlign: "middle" }} /> {formatDate(log.timestamp)}</div>
                                            <div><Activity size={12} style={{ display: "inline", marginRight: "0.25rem", verticalAlign: "middle" }} /> Check-in: {formatTime(log.timestamp)}</div>
                                            <div><Activity size={12} style={{ display: "inline", marginRight: "0.25rem", verticalAlign: "middle" }} /> {log.latitude.toFixed(4)}, {log.longitude.toFixed(4)}</div>
                                        </div>
                                        <button
                                            className="btn-delete"
                                            style={{ marginTop: "0.75rem", width: "100%" }}
                                            onClick={() => handleDelete(log.id)}
                                        >
                                            <Trash2 size={14} /> ลบข้อมูล
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </>
            )}

            {/*TAB: USERS */}
            {activeTab === "users" && (
                <>
                    {usersLoading ? (
                        <div className="loading-state">
                            <div className="spinner" />
                            <p>กำลังโหลดข้อมูลผู้ใช้...</p>
                        </div>
                    ) : users.length === 0 ? (
                        <div className="empty-state">
                            <Users size={48} strokeWidth={1} style={{ opacity: 0.3 }} />
                            <p>ยังไม่มีผู้ใช้งานในระบบ</p>
                        </div>
                    ) : (
                        <>
                            {/* Desktop Table */}
                            <div className="table-wrapper">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>ชื่อ-นามสกุล</th>
                                            <th>อีเมล</th>
                                            <th>แผนก</th>
                                            <th>บทบาท</th>
                                            <th>วันสมัคร</th>
                                            <th>เปลี่ยน Role</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map((user) => (
                                            <tr key={user.id}>
                                                <td className="table-name">{user.full_name || "-"}</td>
                                                <td>{user.email || "-"}</td>
                                                <td>{user.department || "-"}</td>
                                                <td>
                                                    <span className={`role-badge ${user.role === "admin" ? "role-admin" : "role-user"}`}>
                                                        <ShieldCheck size={12} style={{ display: "inline", marginRight: "0.25rem", verticalAlign: "middle" }} />
                                                        {user.role === "admin" ? "Admin" : "User"}
                                                    </span>
                                                </td>
                                                <td>{formatDate(user.created_at)}</td>
                                                <td>
                                                    <select
                                                        className="input filter-input"
                                                        value={user.role}
                                                        onChange={(e) =>
                                                            handleRoleChange(user.id, e.target.value as "admin" | "user")
                                                        }
                                                        style={{ padding: "0.3rem 0.6rem", minWidth: "100px" }}
                                                    >
                                                        <option value="user">User</option>
                                                        <option value="admin">Admin</option>
                                                    </select>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile Cards */}
                            <div className="mobile-cards">
                                {users.map((user) => (
                                    <div key={user.id} className="log-card">
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
                                            <div>
                                                <h3 className="log-card-name" style={{ marginBottom: "0.2rem" }}>{user.full_name || "-"}</h3>
                                                <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{user.email || "-"}</div>
                                            </div>
                                            <span className={`role-badge ${user.role === "admin" ? "role-admin" : "role-user"}`}>
                                                <ShieldCheck size={12} style={{ display: "inline", marginRight: "0.25rem", verticalAlign: "middle" }} />
                                                {user.role === "admin" ? "Admin" : "User"}
                                            </span>
                                        </div>
                                        <div className="log-card-details" style={{ marginTop: "0.75rem", gap: "0.5rem" }}>
                                            <div><strong>แผนก:</strong> {user.department || "-"}</div>
                                            <div><strong>วันสมัคร:</strong> {formatDate(user.created_at)}</div>
                                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.25rem" }}>
                                                <strong style={{ whiteSpace: "nowrap" }}>เปลี่ยนสิทธิ์:</strong>
                                                <select
                                                    className="input filter-input"
                                                    value={user.role}
                                                    onChange={(e) =>
                                                        handleRoleChange(user.id, e.target.value as "admin" | "user")
                                                    }
                                                    style={{ padding: "0.3rem 0.6rem", minWidth: "100px", flex: 1 }}
                                                >
                                                    <option value="user">User</option>
                                                    <option value="admin">Admin</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </>
            )}

            {/* ===== TAB: STATS ===== */}
            {activeTab === "stats" && (
                <div className="stats-detail-grid">
                    <div className="stats-section">
                        <h2 className="stats-title" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                            <Activity size={18} /> การลงเวลาตามกะ
                        </h2>
                        <div className="bar-chart">
                            {shiftCounts.map((shift) => {
                                const maxCount = Math.max(...shiftCounts.map((s) => s.count), 1);
                                const pct = (shift.count / maxCount) * 100;
                                return (
                                    <div key={shift.name} className="bar-row">
                                        <span className="bar-label">{shift.name}</span>
                                        <div className="bar-track">
                                            <div
                                                className="bar-fill"
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                        <span className="bar-value">{shift.count}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="stats-section">
                        <h2 className="stats-title" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                            <CalendarDays size={18} /> ข้อมูลช่วงเวลา
                        </h2>
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                            <div className="stat-detail-row">
                                <span>รายการวันนี้</span>
                                <strong>{todayLogs.length}</strong>
                            </div>
                            <div className="stat-detail-row">
                                <span>อยู่ในระบบ (check-in)</span>
                                <strong>{checkedInNow}</strong>
                            </div>
                            <div className="stat-detail-row">
                                <span>รายการทั้งหมด</span>
                                <strong>{logs.length}</strong>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
