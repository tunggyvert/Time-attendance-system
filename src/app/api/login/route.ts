import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { error } from "console";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json(
                { error: "ข้อมูลไม่ครบถ้วน" },
                { status: 400 }
            )
        }

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        })

        if (error) {
            return NextResponse.json(
                { error: "email หรือ password ไม่ถูกต้อง" },
                { status: 401 }
            )
        }

        return NextResponse.json({
            success: true,
            user: data.user,
            session: data.session,
        })

    } catch (err: any) {
        console.error("login failed : ", err);
        return NextResponse.json(
            { error: "เกิดข้อผิดพลาดภายในระบบ" },
            { status: 500 }
        )
    }
}