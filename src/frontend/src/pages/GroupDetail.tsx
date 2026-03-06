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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRightLeft,
  Loader2,
  PlusCircle,
  Receipt,
  Trash2,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Group } from "../backend.d";
import { AddExpenseModal } from "../components/AddExpenseModal";
import { AddParticipantModal } from "../components/AddParticipantModal";
import {
  useCalculateBalances,
  useDeleteExpense,
  useDeleteGroup,
  useListExpenses,
  useListParticipants,
} from "../hooks/useQueries";
import {
  formatNanosDate,
  formatUSD,
  getInitials,
  stringToHue,
} from "../utils/format";

interface GroupDetailProps {
  group: Group;
  onBack: () => void;
}

function ParticipantAvatar({
  name,
  size = "sm",
}: {
  name: string;
  size?: "sm" | "md";
}) {
  const hue = stringToHue(name);
  const sizeClasses = size === "sm" ? "w-7 h-7 text-xs" : "w-9 h-9 text-sm";
  return (
    <div
      className={`${sizeClasses} rounded-full flex items-center justify-center font-bold flex-shrink-0`}
      style={{
        background: `oklch(0.72 0.15 ${hue} / 0.2)`,
        border: `1px solid oklch(0.72 0.15 ${hue} / 0.4)`,
        color: `oklch(0.75 0.15 ${hue})`,
      }}
      title={name}
    >
      {getInitials(name)}
    </div>
  );
}

function SectionHeader({
  icon: Icon,
  title,
  count,
  action,
}: {
  icon: React.ElementType;
  title: string;
  count?: number;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-md bg-primary/15 border border-primary/25 flex items-center justify-center">
          <Icon className="h-3.5 w-3.5 text-primary" />
        </div>
        <h2 className="font-display text-base font-semibold text-foreground">
          {title}
        </h2>
        {count !== undefined && (
          <span className="text-xs text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-full">
            {count}
          </span>
        )}
      </div>
      {action}
    </div>
  );
}

export function GroupDetail({ group, onBack }: GroupDetailProps) {
  const [addParticipantOpen, setAddParticipantOpen] = useState(false);
  const [addExpenseOpen, setAddExpenseOpen] = useState(false);

  const { data: participants = [], isLoading: participantsLoading } =
    useListParticipants(group.id);

  const { data: expenses = [], isLoading: expensesLoading } = useListExpenses(
    group.id,
  );

  const { data: balances, isLoading: balancesLoading } = useCalculateBalances(
    group.id,
  );

  const deleteExpense = useDeleteExpense(group.id);
  const deleteGroup = useDeleteGroup();

  const handleDeleteExpense = async (expenseId: bigint, desc: string) => {
    try {
      await deleteExpense.mutateAsync(expenseId);
      toast.success(`"${desc}" deleted`);
    } catch {
      toast.error("Failed to delete expense.");
    }
  };

  const handleDeleteGroup = async () => {
    try {
      await deleteGroup.mutateAsync(group.id);
      toast.success(`Group "${group.name}" deleted`);
      onBack();
    } catch {
      toast.error("Failed to delete group.");
    }
  };

  const netBalances = balances?.netBalances ?? [];
  const settlements = balances?.settlements ?? [];

  return (
    <main className="flex-1 container max-w-5xl py-6 px-4 sm:px-6">
      {/* Back button + Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <button
          type="button"
          data-ocid="nav.dashboard_link"
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-5 group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
          Back to Dashboard
        </button>

        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground leading-tight">
              {group.name}
            </h1>
            {group.description && (
              <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed max-w-xl">
                {group.description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <Button
              data-ocid="group.add_expense_button"
              onClick={() => setAddExpenseOpen(true)}
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold glow-primary-sm gap-2"
              size="sm"
              disabled={participants.length === 0}
            >
              <PlusCircle className="h-4 w-4" />
              Add Expense
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  data-ocid="group.delete_group_button"
                  className="text-destructive/70 hover:text-destructive hover:bg-destructive/10 border border-destructive/20 hover:border-destructive/40"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="bg-card border-border/60">
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-display text-xl">
                    Delete Group?
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-muted-foreground">
                    This will permanently delete "{group.name}" and all its
                    expenses. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="text-muted-foreground">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteGroup}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    {deleteGroup.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : null}
                    Delete Group
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Participants + Expenses */}
        <div className="lg:col-span-2 space-y-6">
          {/* Participants Panel */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-xl border border-border/60 p-5 shadow-card"
          >
            <SectionHeader
              icon={Users}
              title="Participants"
              count={participants.length}
              action={
                <Button
                  size="sm"
                  variant="ghost"
                  data-ocid="group.add_participant_button"
                  onClick={() => setAddParticipantOpen(true)}
                  className="text-primary hover:text-primary/80 hover:bg-primary/10 border border-primary/25 hover:border-primary/40 text-xs gap-1.5 h-7 px-3"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Add
                </Button>
              }
            />

            <div data-ocid="group.participants_list" className="min-h-[60px]">
              {participantsLoading ? (
                <div className="flex gap-2 flex-wrap">
                  {[1, 2, 3].map((i) => (
                    <Skeleton
                      key={i}
                      className="h-8 w-24 rounded-full animate-shimmer"
                    />
                  ))}
                </div>
              ) : participants.length === 0 ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground py-2">
                  <AlertCircle className="h-4 w-4 text-muted-foreground/60" />
                  No participants yet. Add someone to get started.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {participants.map((p) => (
                    <div
                      key={p}
                      className="flex items-center gap-2 bg-background/60 border border-border/50 rounded-full px-3 py-1.5"
                    >
                      <ParticipantAvatar name={p} size="sm" />
                      <span className="text-sm text-foreground/90 font-medium">
                        {p}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.section>

          {/* Expenses Panel */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-card rounded-xl border border-border/60 p-5 shadow-card"
          >
            <SectionHeader
              icon={Receipt}
              title="Expenses"
              count={expenses.length}
            />

            <div data-ocid="group.expenses_list" className="space-y-2">
              {expensesLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => (
                    <Skeleton
                      key={i}
                      className="h-16 w-full rounded-lg animate-shimmer"
                    />
                  ))}
                </div>
              ) : expenses.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  data-ocid="group.empty_state"
                  className="py-10 text-center"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-3">
                    <Receipt className="h-6 w-6 text-primary/60" />
                  </div>
                  <p className="text-muted-foreground text-sm font-medium">
                    No expenses yet
                  </p>
                  <p className="text-muted-foreground/70 text-xs mt-1">
                    Add an expense to start splitting costs.
                  </p>
                  {participants.length === 0 && (
                    <p className="text-amber-500/80 text-xs mt-2">
                      Add participants first before adding expenses.
                    </p>
                  )}
                </motion.div>
              ) : (
                <AnimatePresence>
                  {expenses.map((expense, i) => {
                    const markerIndex = i + 1;
                    return (
                      <motion.div
                        key={expense.id.toString()}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        transition={{ delay: i * 0.04 }}
                        data-ocid={`group.expense_item.${markerIndex}`}
                        className="flex items-start gap-3 p-3.5 rounded-lg bg-background/50 hover:bg-background/80 border border-border/40 hover:border-border/70 transition-all group"
                      >
                        {/* Payer avatar */}
                        <ParticipantAvatar name={expense.payer} size="md" />

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-medium text-foreground text-sm leading-tight">
                                {expense.description}
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                <span className="text-foreground/70">
                                  {expense.payer}
                                </span>{" "}
                                paid · {formatNanosDate(expense.date)}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <span className="font-display font-bold text-foreground text-sm">
                                {formatUSD(expense.amount)}
                              </span>
                              <button
                                type="button"
                                data-ocid={`group.expense_delete_button.${markerIndex}`}
                                onClick={() =>
                                  handleDeleteExpense(
                                    expense.id,
                                    expense.description,
                                  )
                                }
                                disabled={deleteExpense.isPending}
                                className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all p-1 rounded hover:bg-destructive/10"
                                title="Delete expense"
                              >
                                {deleteExpense.isPending ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>
                          </div>

                          {/* Participants chips */}
                          <div className="flex flex-wrap gap-1 mt-2">
                            {expense.participants.map((p) => (
                              <span
                                key={p}
                                className="text-xs text-muted-foreground/80 bg-muted/40 border border-border/30 rounded-full px-2 py-0.5"
                              >
                                {p}
                              </span>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>
          </motion.section>
        </div>

        {/* Right column: Balances + Settlements */}
        <div className="space-y-6">
          {/* Balances Panel */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            data-ocid="group.balances_panel"
            className="bg-card rounded-xl border border-border/60 p-5 shadow-card"
          >
            <SectionHeader icon={TrendingUp} title="Balances" />

            {balancesLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton
                    key={i}
                    className="h-10 w-full rounded-lg animate-shimmer"
                  />
                ))}
              </div>
            ) : netBalances.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                Add expenses to see balances.
              </p>
            ) : (
              <div className="space-y-2">
                {netBalances.map(([name, balance]) => (
                  <div
                    key={name}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-background/50 border border-border/40"
                  >
                    <div className="flex items-center gap-2">
                      <ParticipantAvatar name={name} size="sm" />
                      <span className="text-sm text-foreground/90 font-medium">
                        {name}
                      </span>
                    </div>
                    <Badge
                      variant="outline"
                      className={
                        balance > 0
                          ? "bg-primary/15 text-primary border-primary/30 font-semibold font-display"
                          : balance < 0
                            ? "bg-destructive/15 text-destructive border-destructive/30 font-semibold font-display"
                            : "bg-muted/40 text-muted-foreground border-border/40 font-semibold font-display"
                      }
                    >
                      {balance > 0 ? "+" : ""}
                      {formatUSD(balance)}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </motion.section>

          {/* Settlements Panel */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            data-ocid="group.settlements_panel"
            className="bg-card rounded-xl border border-border/60 p-5 shadow-card"
          >
            <SectionHeader icon={ArrowRightLeft} title="Settlements" />

            {balancesLoading ? (
              <div className="space-y-2">
                {[1, 2].map((i) => (
                  <Skeleton
                    key={i}
                    className="h-14 w-full rounded-lg animate-shimmer"
                  />
                ))}
              </div>
            ) : settlements.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                {netBalances.length === 0
                  ? "Add expenses to calculate settlements."
                  : "All settled up! 🎉"}
              </p>
            ) : (
              <div className="space-y-2">
                {settlements.map((settlement, i) => (
                  <motion.div
                    key={`${settlement.from}-${settlement.to}-${i}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="relative overflow-hidden p-3.5 rounded-lg border border-border/50 bg-background/40"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <ParticipantAvatar name={settlement.from} size="sm" />
                      <span className="text-sm font-medium text-foreground/90">
                        {settlement.from}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 pl-1">
                      <div className="w-5 h-5 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center">
                        <ArrowRightLeft className="h-2.5 w-2.5 text-primary" />
                      </div>
                      <span className="text-xs text-muted-foreground">
                        pays
                      </span>
                      <span className="font-display font-bold text-primary text-sm">
                        {formatUSD(settlement.amount)}
                      </span>
                      <span className="text-xs text-muted-foreground">to</span>
                      <div className="flex items-center gap-1.5">
                        <ParticipantAvatar name={settlement.to} size="sm" />
                        <span className="text-sm font-medium text-foreground/90">
                          {settlement.to}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.section>
        </div>
      </div>

      {/* Modals */}
      <AddParticipantModal
        groupId={group.id}
        open={addParticipantOpen}
        onOpenChange={setAddParticipantOpen}
      />
      <AddExpenseModal
        groupId={group.id}
        participants={participants}
        open={addExpenseOpen}
        onOpenChange={setAddExpenseOpen}
      />
    </main>
  );
}
