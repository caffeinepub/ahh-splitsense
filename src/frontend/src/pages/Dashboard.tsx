import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, Layers, PlusCircle, Sparkles, Users } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Group } from "../backend.d";
import { AddGroupModal } from "../components/AddGroupModal";
import { useListGroups } from "../hooks/useQueries";

interface DashboardProps {
  onOpenGroup: (group: Group) => void;
}

const SAMPLE_GROUPS: Array<{
  emoji: string;
  color: string;
}> = [
  { emoji: "✈️", color: "oklch(0.72 0.18 160)" },
  { emoji: "🍕", color: "oklch(0.78 0.16 85)" },
  { emoji: "🏠", color: "oklch(0.65 0.2 195)" },
  { emoji: "🎉", color: "oklch(0.68 0.2 285)" },
  { emoji: "🚗", color: "oklch(0.62 0.22 22)" },
];

function getGroupAccent(index: number) {
  return SAMPLE_GROUPS[index % SAMPLE_GROUPS.length];
}

function GroupCard({
  group,
  index,
  onOpen,
}: {
  group: Group;
  index: number;
  onOpen: () => void;
}) {
  const accent = getGroupAccent(index);
  const markerIndex = index + 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.35 }}
      data-ocid={`dashboard.group_card.${markerIndex}`}
      className="group relative bg-card rounded-xl border border-border/60 p-5 flex flex-col gap-4 shadow-card hover:shadow-card-hover hover:border-border/90 transition-all duration-200 cursor-pointer overflow-hidden"
      onClick={onOpen}
    >
      {/* Subtle accent line at top */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5 rounded-t-xl opacity-60"
        style={{ background: accent.color }}
      />

      <div className="flex items-start gap-4">
        {/* Emoji avatar */}
        <div
          className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl flex-shrink-0 shadow-glow-sm"
          style={{
            background: `${accent.color}18`,
            border: `1px solid ${accent.color}30`,
          }}
        >
          {accent.emoji}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-display text-base font-semibold text-foreground truncate leading-tight mb-1">
            {group.name}
          </h3>
          {group.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
              {group.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Users className="h-3.5 w-3.5" />
          <span>Group #{(index + 1).toString()}</span>
        </div>
        <Button
          size="sm"
          data-ocid={`dashboard.open_group_button.${markerIndex}`}
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          className="bg-primary/15 hover:bg-primary/25 text-primary border border-primary/30 hover:border-primary/50 text-xs font-semibold transition-all duration-200 gap-1.5 h-7 px-3"
          variant="ghost"
        >
          Open
          <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
        </Button>
      </div>
    </motion.div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="bg-card rounded-xl border border-border/60 p-5 space-y-4"
          data-ocid="dashboard.loading_state"
        >
          <div className="flex items-start gap-4">
            <Skeleton className="w-12 h-12 rounded-lg animate-shimmer" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4 animate-shimmer" />
              <Skeleton className="h-3 w-full animate-shimmer" />
              <Skeleton className="h-3 w-2/3 animate-shimmer" />
            </div>
          </div>
          <div className="flex justify-between items-center">
            <Skeleton className="h-3 w-16 animate-shimmer" />
            <Skeleton className="h-7 w-16 rounded-md animate-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Dashboard({ onOpenGroup }: DashboardProps) {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const { data: groups, isLoading, isError } = useListGroups();

  return (
    <main className="flex-1 container max-w-5xl py-8 px-4 sm:px-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-center gap-2 mb-1">
            <Layers className="h-5 w-5 text-primary" />
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">
              Your Groups
            </span>
          </div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Expense Groups
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage shared expenses with friends, family, and colleagues.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Button
            data-ocid="dashboard.create_group_button"
            onClick={() => setCreateModalOpen(true)}
            className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold glow-primary-sm gap-2"
          >
            <PlusCircle className="h-4 w-4" />
            New Group
          </Button>
        </motion.div>
      </div>

      {/* Content */}
      {isLoading ? (
        <LoadingSkeleton />
      ) : isError ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          data-ocid="dashboard.error_state"
          className="bg-destructive/10 border border-destructive/30 rounded-xl p-8 text-center"
        >
          <p className="text-destructive font-medium">Failed to load groups.</p>
          <p className="text-muted-foreground text-sm mt-1">
            Check your connection and try again.
          </p>
        </motion.div>
      ) : groups && groups.length > 0 ? (
        <div
          data-ocid="dashboard.groups_list"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <AnimatePresence>
            {groups.map((group, i) => (
              <GroupCard
                key={group.id.toString()}
                group={group}
                index={i}
                onOpen={() => onOpenGroup(group)}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          data-ocid="dashboard.empty_state"
          className="flex flex-col items-center justify-center py-20 px-4 text-center"
        >
          {/* Decorative orb */}
          <div className="relative mb-6">
            <div className="w-24 h-24 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Sparkles className="h-10 w-10 text-primary/70" />
            </div>
            <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary/20 border border-primary/30" />
            <div className="absolute -bottom-1 -left-1 w-4 h-4 rounded-full bg-primary/15 border border-primary/25" />
          </div>

          <h2 className="font-display text-2xl font-bold text-foreground mb-2">
            No groups yet
          </h2>
          <p className="text-muted-foreground max-w-sm mb-6 leading-relaxed">
            Create your first expense group to start splitting bills with your
            friends, roommates, or travel companions.
          </p>
          <Button
            onClick={() => setCreateModalOpen(true)}
            className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold glow-primary gap-2"
            size="lg"
          >
            <PlusCircle className="h-5 w-5" />
            Create your first group
          </Button>
        </motion.div>
      )}

      <AddGroupModal open={createModalOpen} onOpenChange={setCreateModalOpen} />
    </main>
  );
}
