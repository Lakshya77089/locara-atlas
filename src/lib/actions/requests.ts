"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { createRequest } from "@/lib/data";

export interface RequestState {
  error?: string;
  success?: boolean;
}

export async function submitRequest(
  _prev: RequestState,
  formData: FormData
): Promise<RequestState> {
  const session = await getSession();
  if (!session) return { error: "Your session has expired. Please sign in again." };

  const task_type = String(formData.get("task_type") ?? "").trim();
  const environment = String(formData.get("environment") ?? "").trim();
  const hours_needed = Number(formData.get("hours_needed") ?? 0);
  const deadline = String(formData.get("deadline") ?? "").trim();
  const special_requirements = String(formData.get("special_requirements") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  if (!task_type || !environment || !hours_needed || !deadline) {
    return { error: "Please fill in all required fields." };
  }

  try {
    await createRequest(session.organization.id, session.user.id, {
      task_type,
      environment,
      hours_needed,
      deadline,
      special_requirements: special_requirements || null,
      notes: notes || null,
    });
  } catch {
    return { error: "Could not submit your request. Please try again." };
  }

  revalidatePath("/requests");
  return { success: true };
}
