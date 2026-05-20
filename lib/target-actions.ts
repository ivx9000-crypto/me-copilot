"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function createTarget(formData: FormData) {
  const organisationId = String(formData.get("organisation_id") || "");
  const projectId = String(formData.get("project_id") || "");
  const indicatorId = String(formData.get("indicator_id") || "");
  const period = String(formData.get("period") || "");
  const targetValue = String(formData.get("target_value") || "");
  const notes = String(formData.get("notes") || "");

  if (!organisationId || !projectId || !indicatorId || !period || !targetValue) {
    throw new Error("Organisation, project, indicator, period, and target value are required");
  }

  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { error } = await supabase.from("targets").insert({
    organisation_id: organisationId,
    project_id: projectId,
    indicator_id: indicatorId,
    period,
    target_value: Number(targetValue),
    notes,
    created_by: user.id,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/targets");
  redirect("/targets");
}