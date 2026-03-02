import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
);

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const date = searchParams.get("date");
        const shift = searchParams.get("shift");

        let query = supabaseAdmin
            .from("time_logs")
            .select("*")
            .order("timestamp", { ascending: false });

        if (shift) {
            query = query.eq("shift_type", shift);
        }

        if (date) {
            query = query
                .gte("timestamp", `${date}T00:00:00`)
                .lte("timestamp", `${date}T23:59:59`);
        }

        // --- Filter by authenticated user (for employee dashboard) ---
        const authHeader = req.headers.get("authorization");
        if (authHeader?.startsWith("Bearer ")) {
            const token = authHeader.replace("Bearer ", "");
            const { data: { user } } = await supabaseAdmin.auth.getUser(token);

            if (user) {
                // Check role — admin sees everything, user sees only their own
                const { data: profile } = await supabaseAdmin
                    .from("profiles")
                    .select("role, full_name")
                    .eq("id", user.id)
                    .single();

                if (profile?.role !== "admin") {
                    // Filter by employee_name matching the logged-in user's full_name
                    const name = profile?.full_name || user.email?.split("@")[0] || "";
                    if (name) {
                        query = query.eq("employee_name", name);
                    }
                }
            }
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
