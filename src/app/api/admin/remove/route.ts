import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function DELETE(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json(
                { error: "ไม่พบ ID ที่ต้องการลบ" },
                { status: 400 }
            );
        }

        const { error } = await supabase
            .from("time_logs")
            .delete()
            .eq("id", id);

        if (error) {
            console.error("delete log error:", error);
            return NextResponse.json(
                { error: "ลบข้อมูลล้มเหลว" },
                { status: 500 }
            );
        }

        return NextResponse.json({ success: true });
    } catch (err: any) {
        console.error("delete log error : ", err);
        return NextResponse.json(
            { error: "เกิดข้อผิดพลาดภายในระบบ" },
            { status: 500 }
        );
    }
}
