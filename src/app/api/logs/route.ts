import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const date = searchParams.get("date");
        const shift = searchParams.get("shift");

        let query = supabase
            .from("time_logs")
            .select("*")
            .order("timestamp", { ascending: false });

        if (shift) {
            query = query.eq("shift_type", shift);
        }

        if (date) {
            // Filter by date (YYYY-MM-DD)
            query = query
                .gte("timestamp", `${date}T00:00:00`)
                .lte("timestamp", `${date}T23:59:59`);
        }

        const { data, error } = await query;

        if (error) {
            console.error("Query error:", error);
            return NextResponse.json(
                { error: "ดึงข้อมูลล้มเหลว" },
                { status: 500 }
            );
        }

        return NextResponse.json(data);
    } catch (err) {
        console.error("Logs error:", err);
        return NextResponse.json(
            { error: "เกิดข้อผิดพลาดภายในระบบ" },
            { status: 500 }
        );
    }
}
