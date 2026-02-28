import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Admin client ใช้ service_role key — ทำงานได้เฉพาะ server-side เท่านั้น
// ข้อดี: สามารถสร้าง user โดยไม่ต้องยืนยัน email (email_confirm: true)
const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    }
);

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { email, password, confirmpassword, fullName } = body;

        if (!email || !password || !confirmpassword) {
            return NextResponse.json(
                { error: "ข้อมูลไม่ครบถ้วน" },
                { status: 400 }
            );
        }

        if (password !== confirmpassword) {
            return NextResponse.json(
                { error: "รหัสผ่านไม่ตรงกัน" },
                { status: 400 }
            );
        }

        if (password.length < 6) {
            return NextResponse.json(
                { error: "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร" },
                { status: 400 }
            );
        }

        // สร้าง user ด้วย Admin API → email ถูก confirm อัตโนมัติ ไม่ต้องคลิกลิงก์
        const { data, error } = await supabaseAdmin.auth.admin.createUser({
            email,
            password,
            email_confirm: true,          // ← ข้ามการยืนยัน email
            user_metadata: {
                full_name: fullName ?? "",
            },
        });

        if (error) {
            console.error("register failed:", error);
            return NextResponse.json(
                { error: error.message },
                { status: 400 }
            );
        }

        // อัปเดต full_name ใน profiles table (trigger จะสร้าง row ให้อัตโนมัติ)
        if (data.user && fullName) {
            await supabaseAdmin
                .from("profiles")
                .update({ full_name: fullName })
                .eq("id", data.user.id);
        }

        return NextResponse.json({
            success: true,
            message: "สมัครสมาชิกสำเร็จ สามารถเข้าสู่ระบบได้เลย",
            user: { id: data.user?.id, email: data.user?.email },
        });

    } catch (err: unknown) {
        console.error("register error:", err);
        return NextResponse.json(
            { error: "เกิดข้อผิดพลาดภายในระบบ" },
            { status: 500 }
        );
    }
}