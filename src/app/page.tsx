"use client";

import { useState, useCallback } from "react";
import CameraCapture from "@/components/CameraCapture";
import ShiftSelector from "@/components/ShiftSelector";
import GpsStatus from "@/components/GpsStatus";
import Toast from "@/components/Toast";
import { SHIFTS } from "@/lib/shifts";
import { autoDetectShift } from "@/lib/shifts";
import Link from "next/link";

interface ToastState {
  message: string;
  type: "success" | "error";
}

export default function HomePage() {
  const [employeeName, setEmployeeName] = useState("");
  const [selectedShift, setSelectedShift] = useState(autoDetectShift().id);
  const [gpsInRange, setGpsInRange] = useState(false);
  const [latitude, setLatitude] = useState(0);
  const [longitude, setLongitude] = useState(0);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const handleGpsChange = useCallback(
    (inRange: boolean, lat: number, lng: number) => {
      setGpsInRange(inRange);
      setLatitude(lat);
      setLongitude(lng);
    },
    []
  );

  const handleCheckIn = async () => {
    if (!employeeName.trim()) {
      setToast({ message: "กรุณากรอกชื่อพนักงาน", type: "error" });
      return;
    }
    if (!capturedPhoto) {
      setToast({ message: "กรุณาถ่ายรูปยืนยันตัวตน", type: "error" });
      return;
    }

    setSubmitting(true);

    const shiftLabel =
      SHIFTS.find((s) => s.id === selectedShift)?.label ?? selectedShift;

    try {
      const res = await fetch("/api/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeName: employeeName.trim(),
          shiftType: shiftLabel,
          latitude,
          longitude,
          photoBase64: capturedPhoto,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "เกิดข้อผิดพลาด");
      }

      setToast({ message: "ลงเวลาสำเร็จ!", type: "success" });
      // Reset form
      setCapturedPhoto(null);
      setEmployeeName("");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการลงเวลา";
      setToast({ message, type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit =
    employeeName.trim() && capturedPhoto && gpsInRange && !submitting;

  return (
    <main className="page-container">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div className="hero-header">
        <h1 className="hero-title">
          <span className="hero-icon"></span>
          ระบบลงเวลา
        </h1>
        <p className="hero-subtitle">Face Scan + GPS Check-in</p>
        <Link href="/admin" className="router-link">
          Admin Dashboard →
        </Link>
        <Link href="/auth/login" className="router-link ">
          Login
        </Link>
        <Link href="/auth/register" className="router-link">
          Register
        </Link>
      </div>

      <div className="main-grid">
        {/* Left Column */}
        <div className="col">
          {/* Employee Name */}
          <div className="card">
            <label className="card-label">
              <span className="card-label-icon"></span>
              ชื่อพนักงาน
            </label>
            <input
              type="text"
              value={employeeName}
              onChange={(e) => setEmployeeName(e.target.value)}
              className="input"
              placeholder="กรอกชื่อ-นามสกุล"
            />
          </div>

          {/* Shift Selector */}
          <div className="card">
            <label className="card-label">
              <span className="card-label-icon"></span>
              เลือกกะ / ช่วงเวลา
            </label>
            <ShiftSelector
              selected={selectedShift}
              onSelect={setSelectedShift}
            />
          </div>

          {/* GPS Status */}
          <GpsStatus onStatusChange={handleGpsChange} />
        </div>

        {/* Right Column */}
        <div className="col">
          {/* Camera */}
          <div className="card">
            <label className="card-label">
              <span className="card-label-icon">📷</span>
              ถ่ายรูปยืนยันตัวตน
            </label>
            <CameraCapture
              disabled={!gpsInRange}
              onCapture={(src) => setCapturedPhoto(src)}
            />
          </div>

          {/* Check-in Button */}
          <button
            onClick={handleCheckIn}
            disabled={!canSubmit}
            className={`btn btn-checkin ${canSubmit ? "" : "btn-disabled"}`}
            type="button"
          >
            {submitting ? (
              <span className="btn-spinner">กำลังบันทึก...</span>
            ) : (
              <span>ตอกบัตร</span>
            )}
          </button>
        </div>
      </div>
    </main>
  );
}
