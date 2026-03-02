import { supabase } from "@/lib/supabase";
import { notFound } from "next/navigation";
import { InviteClient } from "./invite-client";

interface GuestData {
  id: string;
  full_name: string;
  invite_code: string;
  companions: string[] | null;
  rsvp_status: string;
}

export default async function InvitePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;

  const { data: guest } = await supabase
    .from("guests")
    .select("id, full_name, invite_code, companions, rsvp_status")
    .eq("invite_code", code)
    .single();

  if (!guest) notFound();

  const guestData: GuestData = {
    id: guest.id,
    full_name: guest.full_name,
    invite_code: guest.invite_code,
    companions: guest.companions,
    rsvp_status: guest.rsvp_status ?? "pending",
  };

  return <InviteClient guest={guestData} />;
}
