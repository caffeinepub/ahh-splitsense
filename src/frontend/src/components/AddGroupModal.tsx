import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, PlusCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useCreateGroup } from "../hooks/useQueries";

interface AddGroupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: React.ReactNode;
}

export function AddGroupModal({
  open,
  onOpenChange,
  trigger,
}: AddGroupModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const createGroup = useCreateGroup();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Group name is required");
      return;
    }

    try {
      await createGroup.mutateAsync({
        name: name.trim(),
        description: description.trim(),
      });
      toast.success(`Group "${name.trim()}" created!`);
      setName("");
      setDescription("");
      onOpenChange(false);
    } catch {
      toast.error("Failed to create group. Please try again.");
    }
  };

  const handleCancel = () => {
    setName("");
    setDescription("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="bg-card border-border/60 shadow-card max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-foreground">
            Create New Group
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Start tracking shared expenses with your group.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-2">
          <div className="space-y-2">
            <Label
              htmlFor="group-name"
              className="text-foreground/90 font-medium"
            >
              Group Name
            </Label>
            <Input
              id="group-name"
              data-ocid="add_group.name_input"
              placeholder="e.g. Barcelona Trip 2026"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-background border-border/60 focus:border-primary/60 focus:ring-primary/30 placeholder:text-muted-foreground/50"
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="group-desc"
              className="text-foreground/90 font-medium"
            >
              Description{" "}
              <span className="text-muted-foreground font-normal text-xs">
                (optional)
              </span>
            </Label>
            <Textarea
              id="group-desc"
              data-ocid="add_group.description_input"
              placeholder="Brief description of this group..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-background border-border/60 focus:border-primary/60 focus:ring-primary/30 placeholder:text-muted-foreground/50 resize-none"
              rows={3}
            />
          </div>

          <DialogFooter className="gap-2 mt-2">
            <Button
              type="button"
              variant="ghost"
              data-ocid="add_group.cancel_button"
              onClick={handleCancel}
              className="text-muted-foreground hover:text-foreground"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              data-ocid="add_group.submit_button"
              disabled={createGroup.isPending || !name.trim()}
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold glow-primary-sm"
            >
              {createGroup.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Create Group
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
