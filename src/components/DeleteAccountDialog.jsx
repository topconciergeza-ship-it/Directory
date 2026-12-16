import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { deleteMyAccount } from "@/lib/server-fns";
import { clearSaved } from "@/hooks/useSaved";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function DeleteAccountDialog() {
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const removeAccount = useServerFn(deleteMyAccount);

  const handleDelete = async () => {
    setDeleting(true);
    setError("");
    try {
      await removeAccount();
      clearSaved();
      // The session is gone with the account: clear it and land on the directory.
      base44.auth.logout("/");
    } catch (err) {
      setError(err?.message || "We could not delete your account. Please try again.");
      setDeleting(false);
    }
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (deleting) return;
        setOpen(next);
        if (!next) setError("");
      }}
    >
      <AlertDialogTrigger asChild>
        <button className="no-select mt-2.5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-destructive/40 bg-card text-[14px] font-medium text-destructive transition active:scale-[0.99]">
          <Trash2 className="h-4 w-4" /> Delete my account
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent className="max-w-[380px] rounded-[24px] border-border bg-card p-6">
        <AlertDialogHeader className="text-left">
          <AlertDialogTitle className="font-display text-[22px] leading-tight tracking-tight">
            Delete your account?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-[14px] leading-[1.6] text-muted-foreground">
            Your profile details, your saved listings and your access to this account are removed. This cannot be
            undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error ? <p className="text-[13px] text-destructive">{error}</p> : null}
        <AlertDialogFooter className="mt-1 gap-2 sm:justify-stretch">
          <AlertDialogCancel
            disabled={deleting}
            className="no-select mt-0 min-h-[46px] flex-1 rounded-2xl border-border text-[14px] font-medium"
          >
            Keep my account
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={deleting}
            onClick={(event) => {
              event.preventDefault();
              handleDelete();
            }}
            className="no-select min-h-[46px] flex-1 rounded-2xl bg-destructive text-[14px] font-medium text-destructive-foreground hover:bg-destructive/90"
          >
            {deleting ? "Deleting…" : "Delete account"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}