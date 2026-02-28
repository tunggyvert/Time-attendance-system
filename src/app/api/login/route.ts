import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json(
                { error: "ข้อมูลไม่ครบถ้วน" },
                { status: 400 }
            );
        }

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            return NextResponse.json(
                { error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" },
                { status: 401 }
            );
        }

        // Fetch user profile (role)
        const { data: profile } = await supabase
            .from("profiles")
            .select("role, full_name, department")
            .eq("id", data.user.id)
            .single();

        return NextResponse.json({
            success: true,
            user: data.user,
            session: data.session,
            role: profile?.role ?? "user",
            full_name: profile?.full_name ?? "",
        });

    } catch (err: unknown) {
        console.error("login failed:", err);
        return NextResponse.json(
            { error: "เกิดข้อผิดพลาดภายในระบบ" },
            { status: 500 }
        );
    }
}