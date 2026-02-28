import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
);

export async function GET() {
    try {
        const { data: profiles, error } = await supabaseAdmin
            .from("profiles")
            .select("id, full_name, role, department, created_at")
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Fetch users error:", error);
            return NextResponse.json({ error: "ดึงข้อมูลผู้ใช้ไม่สำเร็จ" }, { status: 500 });
        }

        return NextResponse.json(profiles ?? []);
    } catch (err) {
        console.error("Users API error:", err);
        return NextResponse.json({ error: "เกิดข้อผิดพลาดภายในระบบ" }, { status: 500 });
    }
}
