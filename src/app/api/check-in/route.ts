import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Admin client สำหรับ bypass RLS ในการ insert + ดึงชื่อ
const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
);

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { employeeName, shiftType, latitude, longitude, photoBase64 } = body;

        // --- Validate ---
        if (!shiftType || latitude == null || longitude == null || !photoBase64) {
            return NextResponse.json(
                { error: "ข้อมูลไม่ครบถ้วน (กะ, GPS, หรือรูปภาพ)" },
                { status: 400 }
            );
        }

        // --- ดึงชื่อจาก Authorization header (ถ้ามี session) ---
        let finalName = employeeName ?? "Unknown";

        const authHeader = req.headers.get("authorization");
        if (authHeader?.startsWith("Bearer ")) {
            const token = authHeader.replace("Bearer ", "");
            const { data: { user } } = await supabaseAdmin.auth.getUser(token);
            if (user) {
                const { data: profile } = await supabaseAdmin
                    .from("profiles")
                    .select("full_name")
                    .eq("id", user.id)
                    .single();
                if (profile?.full_name) finalName = profile.full_name;
                else if (user.email) finalName = user.email.split("@")[0];
            }
        }

        // --- Upload photo to Supabase Storage ---
        const fileName = `${Date.now()}_${finalName.replace(/\s+/g, "_")}.jpg`;
        const base64Data = photoBase64.replace(/^data:image\/\w+;base64,/, "");
        const buffer = Buffer.from(base64Data, "base64");

        const { error: uploadError } = await supabaseAdmin.storage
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

        const { data: urlData } = supabaseAdmin.storage
            .from("avatars")
            .getPublicUrl(fileName);

        const photoUrl = urlData.publicUrl;

        // --- Insert ลง time_logs ---
        const { error: insertError } = await supabaseAdmin.from("time_logs").insert({
            employee_name: finalName,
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
