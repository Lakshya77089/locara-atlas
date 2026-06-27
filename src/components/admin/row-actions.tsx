"use client";

import { useState, useTransition } from "react";
import { Loader2, Power, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

/** Generic server action that takes an id and returns nothing. */
type IdAction = (id: string) => Promise<void>;

export function ActionButton({
  action,
  id,
  children,
  variant = "outline",
}: {
  action: IdAction;
  id: string;
  children: React.ReactNode;
  variant?: "outline" | "ghost" | "secondary";
}) {
  const [pending, start] = useTransition();
  return (
    <Button
      size="sm"
      variant={variant}
      disabled={pending}
      onClick={() => start(() => action(id))}
    >
      {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : children}
    </Button>
  );
}

export function ToggleActiveButton({
  action,
  id,
  active,
}: {
  action: IdAction;
  id: string;
  active: boolean;
}) {
  return (
    <ActionButton action={action} id={id}>
      <Power className="h-3.5 w-3.5" /> {active ? "Deactivate" : "Activate"}
    </ActionButton>
  );
}

export function PublishToggleButton({
  action,
  id,
  published,
}: {
  action: IdAction;
  id: string;
  published: boolean;
}) {
  return (
    <ActionButton action={action} id={id} variant={published ? "outline" : "secondary"}>
      {published ? "Unpublish" : "Publish"}
    </ActionButton>
  );
}

export function DeleteButton({
  action,
  id,
  name,
}: {
  action: IdAction;
  id: string;
  name: string;
}) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();

  return (
    <>
      <Button
        size="sm"
        variant="ghost"
        className="text-[var(--color-error)] hover:bg-[var(--color-error)]/10"
        onClick={() => setOpen(true)}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete {name}?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-text-secondary">
            This action cannot be undone.
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  await action(id);
                  setOpen(false);
                })
              }
            >
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
