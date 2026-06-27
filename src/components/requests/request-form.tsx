"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { submitRequest, type RequestState } from "@/lib/actions/requests";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ENVIRONMENTS = ["Urban 1RK", "Urban 2BHK", "Rural", "Outdoor", "Other"];

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="brand" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="animate-spin" /> Submitting…
        </>
      ) : (
        <>
          <Send /> Submit Request
        </>
      )}
    </Button>
  );
}

export function RequestForm({
  defaultTask = "",
  defaultEnvironment = "",
}: {
  defaultTask?: string;
  defaultEnvironment?: string;
}) {
  const [state, action] = useActionState<RequestState, FormData>(submitRequest, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state.success]);

  return (
    <form ref={formRef} action={action} className="space-y-4">
      {state.success && (
        <div className="flex items-center gap-2 rounded-lg border border-[var(--color-success)]/30 bg-[var(--color-success)]/10 px-3 py-2 text-sm text-[var(--color-success)]">
          <CheckCircle2 className="h-4 w-4" /> Request submitted. Our team will be in touch.
        </div>
      )}
      {state.error && (
        <div className="rounded-lg border border-[var(--color-error)]/30 bg-[var(--color-error)]/10 px-3 py-2 text-sm text-[var(--color-error)]">
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="task_type">
            Task Type <span className="text-[var(--color-error)]">*</span>
          </Label>
          <Input
            id="task_type"
            name="task_type"
            placeholder="e.g. Cooking, Laundry"
            defaultValue={defaultTask}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="environment">
            Environment <span className="text-[var(--color-error)]">*</span>
          </Label>
          <Select name="environment" defaultValue={defaultEnvironment || undefined}>
            <SelectTrigger id="environment">
              <SelectValue placeholder="Select environment" />
            </SelectTrigger>
            <SelectContent>
              {ENVIRONMENTS.map((e) => (
                <SelectItem key={e} value={e}>
                  {e}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="hours_needed">
            Hours Needed <span className="text-[var(--color-error)]">*</span>
          </Label>
          <Input
            id="hours_needed"
            name="hours_needed"
            type="number"
            min={1}
            placeholder="20"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="deadline">
            Deadline <span className="text-[var(--color-error)]">*</span>
          </Label>
          <Input id="deadline" name="deadline" type="date" required />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="special_requirements">Special Requirements</Label>
        <Textarea
          id="special_requirements"
          name="special_requirements"
          placeholder="Resolution, lighting, hands visibility, etc."
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" name="notes" placeholder="Any additional context" />
      </div>

      <SubmitButton />
    </form>
  );
}
