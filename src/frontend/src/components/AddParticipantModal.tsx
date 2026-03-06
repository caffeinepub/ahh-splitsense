import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAddParticipant } from "../hooks/useQueries";

interface AddParticipantModalProps {
  groupId: bigint;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddParticipantModal({
  groupId,
  open,
  onOpenChange,
}: AddParticipantModalProps) {
  const [participantName, setParticipantName] = useState("");
  const addParticipant = useAddParticipant(groupId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!participantName.trim()) {
      toast.error("Participant name is required");
      return;
    }

    try {
      await addParticipant.mutateAsync(participantName.trim());
      toast.success(`${participantName.trim()} added to the group!`);
      setParticipantName("");
      onOpenChange(false);
    } catch {
      toast.error("Failed to add participant. Please try again.");
    }
  };

  const handleCancel = () => {
    setParticipantName("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border/60 shadow-card max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-foreground">
            Add Participant
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Add someone to split expenses with.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-2">
          <div className="space-y-2">
            <Label
              htmlFor="participant-name"
              className="text-foreground/90 font-medium"
            >
              Name
            </Label>
            <Input
              id="participant-name"
              data-ocid="add_participant.name_input"
              placeholder="e.g. Alice Johnson"
              value={participantName}
              onChange={(e) => setParticipantName(e.target.value)}
              className="bg-background border-border/60 focus:border-primary/60 focus:ring-primary/30 placeholder:text-muted-foreground/50"
              autoFocus
            />
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="ghost"
              data-ocid="add_participant.cancel_button"
              onClick={handleCancel}
              className="text-muted-foreground hover:text-foreground"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              data-ocid="add_participant.submit_button"
              disabled={addParticipant.isPending || !participantName.trim()}
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold glow-primary-sm"
            >
              {addParticipant.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Add Participant
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
