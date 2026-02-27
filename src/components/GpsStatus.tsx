"use client";

import { useEffect, useState } from "react";
import {
    haversineDistance,
    OFFICE_LAT,
    OFFICE_LNG,
    MAX_DISTANCE_METERS,
} from "@/lib/geo";

interface GpsStatusProps {
    onStatusChange: (inRange: boolean, lat: number, lng: number) => void;
}

export default function GpsStatus({ onStatusChange }: GpsStatusProps) {
    const [lat, setLat] = useState<number | null>(null);
    const [lng, setLng] = useState<number | null>(null);
    const [distance, setDistance] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!navigator.geolocation) {
            setError("เบราว์เซอร์ไม่รองรับ GPS");
            setLoading(false);
            return;
        }

        const watchId = navigator.geolocation.watchPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;
                setLat(latitude);
                setLng(longitude);
                setError(null);
                setLoading(false);

                const dist = haversineDistance(
                    latitude,
                    longitude,
                    OFFICE_LAT,
                    OFFICE_LNG
                );
                setDistance(dist);
                onStatusChange(dist <= MAX_DISTANCE_METERS, latitude, longitude);
            },
            (err) => {
                setError(
                    err.code === 1
                        ? "กรุณาอนุญาตการเข้าถึงตำแหน่ง"
                        : "ไม่สามารถดึงตำแหน่งได้"
                );
                setLoading(false);
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
        );

        return () => navigator.geolocation.clearWatch(watchId);
    }, [onStatusChange]);

    const inRange = distance !== null && distance <= MAX_DISTANCE_METERS;

    return (
        <div className={`gps-card ${inRange ? "gps-ok" : "gps-fail"}`}>
            <div className="gps-header">
                <span className="gps-icon"></span>
                <span className="gps-title">ตำแหน่ง GPS</span>
                {loading ? (
                    <span className="gps-badge gps-loading">กำลังค้นหา...</span>
                ) : error ? (
                    <span className="gps-badge gps-error">{error}</span>
                ) : inRange ? (
                    <span className="gps-badge gps-pass">อยู่ในระยะ</span>
                ) : (
                    <span className="gps-badge gps-deny">อยู่นอกระยะ</span>
                )}
            </div>

            {lat !== null && lng !== null && (
                <div className="gps-details">
                    <div className="gps-coord">
                        <span>Lat:</span>
                        <span>{lat.toFixed(6)}</span>
                    </div>
                    <div className="gps-coord">
                        <span>Lng:</span>
                        <span>{lng.toFixed(6)}</span>
                    </div>
                    {distance !== null && (
                        <div className="gps-coord">
                            <span>ระยะห่าง:</span>
                            <span
                                className={inRange ? "text-green" : "text-red"}
                            >
                                {distance < 1000
                                    ? `${Math.round(distance)} ม.`
                                    : `${(distance / 1000).toFixed(2)} กม.`}
                            </span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
