"use client";

import { useRef, useCallback, useState } from "react";
import Webcam from "react-webcam";

interface CameraCaptureProps {
    disabled: boolean;
    onCapture: (imageSrc: string) => void;
}

export default function CameraCapture({
    disabled,
    onCapture,
}: CameraCaptureProps) {
    const webcamRef = useRef<Webcam>(null);
    const [captured, setCaptured] = useState<string | null>(null);

    const videoConstraints = {
        width: 480,
        height: 480,
        facingMode: "user",
    };

    const capture = useCallback(() => {
        const imageSrc = webcamRef.current?.getScreenshot();
        if (imageSrc) {
            setCaptured(imageSrc);
            onCapture(imageSrc);
        }
    }, [onCapture]);

    const retake = () => {
        setCaptured(null);
    };

    if (disabled) {
        return (
            <div className="camera-disabled">
                <div className="camera-disabled-icon"></div>
                <p>กรุณาอยู่ในระยะ 200 เมตรจากออฟฟิศ</p>
                <p className="camera-disabled-sub">เพื่อเปิดใช้งานกล้อง</p>
            </div>
        );
    }

    return (
        <div className="camera-container">
            {!captured ? (
                <>
                    <div className="webcam-wrapper">
                        <Webcam
                            audio={false}
                            ref={webcamRef}
                            screenshotFormat="image/jpeg"
                            videoConstraints={videoConstraints}
                            mirrored
                            className="webcam-video"
                        />
                        <div className="webcam-overlay" />
                    </div>
                    <button onClick={capture} className="btn btn-capture" type="button">
                        ถ่ายรูป
                    </button>
                </>
            ) : (
                <>
                    <div className="webcam-wrapper">
                        <img src={captured} alt="Captured" className="webcam-video" />
                    </div>
                    <div className="camera-actions">
                        <button onClick={retake} className="btn btn-secondary" type="button">
                            ถ่ายใหม่
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
