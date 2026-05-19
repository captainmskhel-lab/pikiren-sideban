"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { ItemType, ProjectStatus } from "@/lib/types";

async function userIdOrThrow() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return { supabase, userId: user.id };
}

function revalidateAll() {
  revalidatePath("/");
  revalidatePath("/inbox");
  revalidatePath("/projects");
  revalidatePath("/areas");
  revalidatePath("/resources");
  revalidatePath("/archives");
  revalidatePath("/search");
}

export async function captureInbox(content: string) {
  const text = content.trim();
  if (!text) return { ok: false as const, error: "Kosong" };
  const { supabase, userId } = await userIdOrThrow();
  const { error } = await supabase.from("items").insert({
    user_id: userId,
    type: "inbox",
    title: text.slice(0, 80),
    content: text
  });
  if (error) return { ok: false as const, error: error.message };
  revalidatePath("/inbox");
  revalidatePath("/");
  return { ok: true as const };
}

export async function toggleKeep(id: string, next: boolean) {
  const { supabase } = await userIdOrThrow();
  await supabase.from("items").update({ is_kept: next }).eq("id", id);
  revalidatePath("/inbox");
}

export async function moveItem(
  id: string,
  target: ItemType,
  opts?: { status?: ProjectStatus; external_url?: string }
) {
  const { supabase } = await userIdOrThrow();
  const patch: Record<string, unknown> = { type: target };
  if (target === "project") patch.status = opts?.status ?? "active";
  else patch.status = null;
  if (target === "resource") patch.external_url = opts?.external_url ?? null;
  if (target !== "inbox") patch.is_kept = false;
  await supabase.from("items").update(patch).eq("id", id);
  revalidateAll();
}

export async function archiveItem(id: string) {
  const { supabase } = await userIdOrThrow();
  const { data } = await supabase.from("items").select("type").eq("id", id).single();
  await supabase
    .from("items")
    .update({ type: "archive", previous_type: data?.type ?? null, is_kept: false })
    .eq("id", id);
  revalidateAll();
}

export async function unarchiveItem(id: string) {
  const { supabase } = await userIdOrThrow();
  const { data } = await supabase.from("items").select("previous_type").eq("id", id).single();
  const target = (data?.previous_type as ItemType | null) ?? "resource";
  await supabase
    .from("items")
    .update({ type: target, previous_type: null })
    .eq("id", id);
  revalidateAll();
}

export async function deleteItem(id: string) {
  const { supabase } = await userIdOrThrow();
  await supabase.from("items").delete().eq("id", id);
  revalidateAll();
}

export async function clearInboxNonKept() {
  const { supabase, userId } = await userIdOrThrow();
  await supabase
    .from("items")
    .delete()
    .eq("user_id", userId)
    .eq("type", "inbox")
    .eq("is_kept", false);
  revalidatePath("/inbox");
  revalidatePath("/");
}

export async function createItem(input: {
  type: ItemType;
  title: string;
  content?: string;
  status?: ProjectStatus;
  next_action?: string;
  external_url?: string;
}) {
  const { supabase, userId } = await userIdOrThrow();
  const row: Record<string, unknown> = {
    user_id: userId,
    type: input.type,
    title: input.title.trim() || "Tanpa judul",
    content: input.content ?? ""
  };
  if (input.type === "project") row.status = input.status ?? "active";
  if (input.next_action) row.next_action = input.next_action;
  if (input.external_url) row.external_url = input.external_url;
  const { data, error } = await supabase.from("items").insert(row).select("id").single();
  if (error) throw new Error(error.message);
  revalidateAll();
  return data.id as string;
}

export async function updateItem(
  id: string,
  patch: Partial<{
    title: string;
    content: string;
    status: ProjectStatus;
    next_action: string;
    external_url: string;
  }>
) {
  const { supabase } = await userIdOrThrow();
  await supabase.from("items").update(patch).eq("id", id);
  revalidateAll();
}

export async function touchOpened(id: string) {
  const { supabase } = await userIdOrThrow();
  await supabase.from("items").update({ last_opened_at: new Date().toISOString() }).eq("id", id);
}

export async function signOut() {
  const { supabase } = await userIdOrThrow();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function sendMagicLink(email: string) {
  const supabase = createClient();
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://pikiren-sideban.vercel.app";
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim(),
    options: { emailRedirectTo: `${site}/auth/callback` }
  });
  return error ? { ok: false as const, error: error.message } : { ok: true as const };
}
