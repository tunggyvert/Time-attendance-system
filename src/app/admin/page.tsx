"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface TimeLog {
    id: string;
    employee_name: string;
    timestamp: string;
    shift_type: string;
    latitude: number;
    longitude: number;
    photo_url: string;
}

export default function AdminPage() {
    const [logs, setLogs] = useState<TimeLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [dateFilter, setDateFilter] = useState("");
    const [shiftFilter, setShiftFilter] = useState("");

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (dateFilter) params.set("date", dateFilter);
            if (shiftFilter) params.set("shift", shiftFilter);

            const res = await fetch(`/api/logs?${params.toString()}`);
            const data = await res.json();

            if (Array.isArray(data)) {
                setLogs(data);
            }
        } catch (err) {
            console.error("Fetch error:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("ต้องการลบข้อมูลนี้ใช่หรือไม่?")) return;
        try {
            const res = await fetch(`/api/admin/remove?id=${id}`, { method: "DELETE" });
            if (!res.ok) {
                const data = await res.json();
                alert(data.error || "ลบข้อมูลล้มเหลว");
                return;
            }
            // Refresh the list after successful delete
            fetchLogs();
        } catch (err) {
            console.error("Delete error:", err);
            alert("เกิดข้อผิดพลาดในการลบข้อมูล");
        }
    };

    useEffect(() => {
        fetchLogs();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dateFilter, shiftFilter]);

    const formatDate = (ts: string) => {
        const d = new Date(ts);
        return d.toLocaleDateString("th-TH", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    const formatTime = (ts: string) => {
        const d = new Date(ts);
        return d.toLocaleTimeString("th-TH", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
        });
    };

    return (
        <main className="page-container">
            {/* Header */}
            <div className="admin-header">
                <div>
                    <h1 className="hero-title">
                        <span className="hero-icon"></span>
                        Admin Dashboard
                    </h1>
                    <p className="hero-subtitle">ประวัติการลงเวลาทั้งหมด</p>
                </div>
                <Link href="/" className="btn btn-back">
                    ← กลับหน้าหลัก
                </Link>
            </div>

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
                    <span className="log-count">
                        {logs.length} รายการ
                    </span>
                </div>
            </div>

            {/* Table / Cards */}
            {loading ? (
                <div className="loading-state">
                    <div className="spinner" />
                    <p>กำลังโหลดข้อมูล...</p>
                </div>
            ) : logs.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-icon"></span>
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
                                    <th>เวลา</th>
                                    <th>กะ</th>
                                    <th>พิกัด GPS</th>
                                    <th>จัดการ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {logs.map((log) => (
                                    <tr key={log.id}>
                                        <td>
                                            <img
                                                src={log.photo_url}
                                                alt={log.employee_name}
                                                className="table-photo"
                                            />
                                        </td>
                                        <td className="table-name">{log.employee_name}</td>
                                        <td>{formatDate(log.timestamp)}</td>
                                        <td>{formatTime(log.timestamp)}</td>
                                        <td>
                                            <span className="shift-badge">{log.shift_type}</span>
                                        </td>
                                        <td className="table-gps">
                                            {log.latitude.toFixed(4)}, {log.longitude.toFixed(4)}
                                        </td>
                                        <td>
                                            <button
                                                className="btn-delete"
                                                onClick={() => handleDelete(log.id)}
                                            >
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
                                    <img
                                        src={log.photo_url}
                                        alt={log.employee_name}
                                        className="log-card-photo"
                                    />
                                    <div>
                                        <h3 className="log-card-name">{log.employee_name}</h3>
                                        <span className="shift-badge">{log.shift_type}</span>
                                    </div>
                                </div>
                                <div className="log-card-details">
                                    <div>
                                        <span></span> {formatDate(log.timestamp)}
                                    </div>
                                    <div>
                                        <span></span> {formatTime(log.timestamp)}
                                    </div>
                                    <div>
                                        <span></span> {log.latitude.toFixed(4)},{" "}
                                        {log.longitude.toFixed(4)}
                                    </div>
                                </div>
                                <button
                                    className="btn-delete"
                                    style={{ marginTop: "0.75rem", width: "100%" }}
                                    onClick={() => handleDelete(log.id)}
                                >
                                    🗑 ลบข้อมูล
                                </button>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </main>
    );
}
