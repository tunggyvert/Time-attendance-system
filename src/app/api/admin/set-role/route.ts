import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
);

export async function PATCH(req: NextRequest) {
    try {
        const body = await req.json();
        const { userId, role } = body;

        if (!userId || !role) {
            return NextResponse.json({ error: "ข้อมูลไม่ครบถ้วน" }, { status: 400 });
        }

        if (!["admin", "user"].includes(role)) {
            return NextResponse.json({ error: "role ไม่ถูกต้อง" }, { status: 400 });
        }

        const { error } = await supabaseAdmin
            .from("profiles")
            .update({ role })
            .eq("id", userId);

        if (error) {
            console.error("Set role error:", error);
            return NextResponse.json({ error: "เปลี่ยน role ไม่สำเร็จ" }, { status: 500 });
        }

        return NextResponse.json({ success: true });
    } catch (err) {
        console.error("Set role error:", err);
        return NextResponse.json({ error: "เกิดข้อผิดพลาดภายในระบบ" }, { status: 500 });
    }
}
