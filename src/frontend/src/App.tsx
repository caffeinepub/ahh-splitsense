import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import type { Group } from "./backend.d";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Dashboard } from "./pages/Dashboard";
import { GroupDetail } from "./pages/GroupDetail";

type View = { page: "dashboard" } | { page: "group"; group: Group };

export default function App() {
  const [view, setView] = useState<View>({ page: "dashboard" });

  const handleOpenGroup = (group: Group) => {
    setView({ page: "group", group });
  };

  const handleBack = () => {
    setView({ page: "dashboard" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <div className="flex-1 flex flex-col">
        {view.page === "dashboard" ? (
          <Dashboard onOpenGroup={handleOpenGroup} />
        ) : (
          <GroupDetail group={view.group} onBack={handleBack} />
        )}
      </div>

      <Footer />
      <Toaster richColors position="bottom-right" />
    </div>
  );
}
