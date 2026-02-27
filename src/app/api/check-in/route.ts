import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { employeeName, shiftType, latitude, longitude, photoBase64 } = body;

        // --- Validate ---
        if (!employeeName || !shiftType || latitude == null || longitude == null || !photoBase64) {
            return NextResponse.json(
                { error: "ข้อมูลไม่ครบถ้วน" },
                { status: 400 }
            );
        }

        // --- Upload photo to Supabase Storage ---
        const fileName = `${Date.now()}_${employeeName.replace(/\s+/g, "_")}.jpg`;

        // Strip data URI prefix
        const base64Data = photoBase64.replace(/^data:image\/\w+;base64,/, "");
        const buffer = Buffer.from(base64Data, "base64");

        const { error: uploadError } = await supabase.storage
            .from("avatars")
            .upload(fileName, buffer, {
                contentType: "image/jpeg",
                upsert: false,
            });

        if (uploadError) {
            console.error("Upload error:", uploadError);
            return NextResponse.json(
                { error: "อัปโหลดรูปภาพล้มเหลว" },
                { status: 500 }
            );
        }

        const { data: urlData } = supabase.storage
            .from("avatars")
            .getPublicUrl(fileName);

        const photoUrl = urlData.publicUrl;

        const { error: insertError } = await supabase.from("time_logs").insert({
            employee_name: employeeName,
            shift_type: shiftType,
            latitude,
            longitude,
            photo_url: photoUrl,
        });

        if (insertError) {
            console.error("Insert error:", insertError);
            return NextResponse.json(
                { error: "บันทึกข้อมูลล้มเหลว" },
                { status: 500 }
            );
        }

        return NextResponse.json({ success: true, photoUrl });
    } catch (err) {
        console.error("Check-in error:", err);
        return NextResponse.json(
            { error: "เกิดข้อผิดพลาดภายในระบบ" },
            { status: 500 }
        );
    }
}
