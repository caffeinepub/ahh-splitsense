import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Receipt } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAddExpense } from "../hooks/useQueries";

interface AddExpenseModalProps {
  groupId: bigint;
  participants: string[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddExpenseModal({
  groupId,
  participants,
  open,
  onOpenChange,
}: AddExpenseModalProps) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [payer, setPayer] = useState("");
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>(
    [],
  );

  const addExpense = useAddExpense(groupId);

  const handleParticipantToggle = (participant: string, checked: boolean) => {
    setSelectedParticipants((prev) =>
      checked ? [...prev, participant] : prev.filter((p) => p !== participant),
    );
  };

  const handleSelectAll = () => {
    if (selectedParticipants.length === participants.length) {
      setSelectedParticipants([]);
    } else {
      setSelectedParticipants([...participants]);
    }
  };

  const resetForm = () => {
    setDescription("");
    setAmount("");
    setPayer("");
    setSelectedParticipants([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!description.trim()) {
      toast.error("Description is required");
      return;
    }

    const parsedAmount = Number.parseFloat(amount);
    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    if (!payer) {
      toast.error("Please select who paid");
      return;
    }

    if (selectedParticipants.length === 0) {
      toast.error("Please select at least one participant");
      return;
    }

    try {
      await addExpense.mutateAsync({
        description: description.trim(),
        amount: parsedAmount,
        payer,
        participants: selectedParticipants,
      });
      toast.success("Expense added successfully!");
      resetForm();
      onOpenChange(false);
    } catch {
      toast.error("Failed to add expense. Please try again.");
    }
  };

  const handleCancel = () => {
    resetForm();
    onOpenChange(false);
  };

  const allSelected =
    participants.length > 0 &&
    selectedParticipants.length === participants.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border/60 shadow-card max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-foreground">
            Add Expense
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Track a shared expense for your group.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-2">
          {/* Description */}
          <div className="space-y-2">
            <Label
              htmlFor="expense-desc"
              className="text-foreground/90 font-medium"
            >
              Description
            </Label>
            <Input
              id="expense-desc"
              data-ocid="add_expense.description_input"
              placeholder="e.g. Dinner at La Paloma"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-background border-border/60 focus:border-primary/60 focus:ring-primary/30 placeholder:text-muted-foreground/50"
              autoFocus
            />
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <Label
              htmlFor="expense-amount"
              className="text-foreground/90 font-medium"
            >
              Amount (USD)
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">
                $
              </span>
              <Input
                id="expense-amount"
                data-ocid="add_expense.amount_input"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="bg-background border-border/60 focus:border-primary/60 focus:ring-primary/30 pl-8 placeholder:text-muted-foreground/50"
              />
            </div>
          </div>

          {/* Payer */}
          <div className="space-y-2">
            <Label className="text-foreground/90 font-medium">Paid by</Label>
            {participants.length === 0 ? (
              <p className="text-sm text-muted-foreground italic">
                Add participants to the group first
              </p>
            ) : (
              <Select value={payer} onValueChange={setPayer}>
                <SelectTrigger
                  data-ocid="add_expense.payer_select"
                  className="bg-background border-border/60 focus:border-primary/60"
                >
                  <SelectValue placeholder="Select who paid..." />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border/60">
                  {participants.map((p) => (
                    <SelectItem key={p} value={p} className="focus:bg-accent">
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Participants */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-foreground/90 font-medium">
                Split between
              </Label>
              {participants.length > 0 && (
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-xs text-primary hover:text-primary/80 transition-colors font-medium"
                >
                  {allSelected ? "Deselect all" : "Select all"}
                </button>
              )}
            </div>
            {participants.length === 0 ? (
              <p className="text-sm text-muted-foreground italic">
                Add participants to the group first
              </p>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {participants.map((participant) => (
                  <div
                    key={participant}
                    className="flex items-center gap-3 p-2.5 rounded-md bg-background/50 hover:bg-background cursor-pointer transition-colors"
                  >
                    <Checkbox
                      id={`participant-${participant}`}
                      checked={selectedParticipants.includes(participant)}
                      onCheckedChange={(checked) =>
                        handleParticipantToggle(participant, checked === true)
                      }
                      className="border-border/60 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <Label
                      htmlFor={`participant-${participant}`}
                      className="text-sm text-foreground/90 cursor-pointer font-normal"
                    >
                      {participant}
                    </Label>
                  </div>
                ))}
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              data-ocid="add_expense.cancel_button"
              onClick={handleCancel}
              className="text-muted-foreground hover:text-foreground"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              data-ocid="add_expense.submit_button"
              disabled={
                addExpense.isPending ||
                !description.trim() ||
                !amount ||
                !payer ||
                selectedParticipants.length === 0
              }
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold glow-primary-sm"
            >
              {addExpense.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Receipt className="mr-2 h-4 w-4" />
                  Add Expense
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
