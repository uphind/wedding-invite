import { supabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { invite_code, response } = await request.json();

    if (!invite_code || !["accepted", "declined"].includes(response)) {
      return NextResponse.json(
        { error: "Invalid invite_code or response" },
        { status: 400 }
      );
    }

    const { data: guest, error: findError } = await supabase
      .from("guests")
      .select("id")
      .eq("invite_code", invite_code)
      .single();

    if (findError || !guest) {
      return NextResponse.json(
        { error: "Guest not found" },
        { status: 404 }
      );
    }

    const { error: updateError } = await supabase
      .from("guests")
      .update({
        rsvp_status: response,
        rsvp_date: new Date().toISOString(),
      })
      .eq("id", guest.id);

    if (updateError) {
      return NextResponse.json(
        { error: "Failed to update RSVP" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, status: response });
  } catch {
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
