import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { email, password, confirmpassword } = body;

        if (!email || !password || !confirmpassword) {
            return NextResponse.json(
                { error: "ข้อมูลไม่ครบถ้วน" },
                { status: 400 }
            )
        }

        if (password != confirmpassword) {
            return NextResponse.json(
                { error: "รหัสผ่านไม่ตรงกัน" },
                { status: 401 }
            )
        }

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
        })

        if (error) {
            return NextResponse.json(
                { error: error.message },
                { status: 400 }
            )
        }

        return NextResponse.json({
            user: data.user,
            session: data.session,
        })

    } catch (err: any) {
        console.error("register failed : ", err);
        return NextResponse.json(
            { error: "เกิดข้อผิดพลาดภายในระบบ" },
            { status: 500 }
        )
    }
}