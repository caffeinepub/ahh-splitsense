import { Button } from "@/components/ui/button";
import { Cpu, Loader2, LogIn, LogOut } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function Header() {
  const { login, clear, isLoggingIn, isLoginSuccess, identity } =
    useInternetIdentity();

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur-md">
      <div className="container max-w-5xl px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          {/* Logo + Name */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="flex items-center gap-3"
          >
            <div className="relative">
              <img
                src="/assets/generated/splitsense-logo-transparent.dim_200x200.png"
                alt="AHH SplitSense Logo"
                className="w-8 h-8 object-contain"
              />
              <div className="absolute inset-0 blur-sm opacity-30 bg-primary rounded-full -z-10" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-heading text-xs font-bold tracking-[0.2em] uppercase text-primary/80">
                AHH
              </span>
              <span className="font-display text-lg font-bold text-foreground leading-none tracking-tight">
                SplitSense
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 ml-2 bg-primary/10 border border-primary/25 rounded-full px-2.5 py-1">
              <Cpu className="h-3 w-3 text-primary" />
              <span className="text-xs font-semibold text-primary/90 tracking-wide">
                AI
              </span>
            </div>
          </motion.div>

          {/* Auth */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            {isLoginSuccess && identity ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:block text-right">
                  <p className="text-xs text-muted-foreground">Logged in as</p>
                  <p className="text-xs font-mono text-foreground/80 max-w-[140px] truncate">
                    {identity.getPrincipal().toString().slice(0, 16)}...
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clear}
                  className="text-muted-foreground hover:text-foreground hover:bg-secondary/80 gap-2 text-xs"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign out</span>
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                onClick={login}
                disabled={isLoggingIn}
                className="bg-primary/15 hover:bg-primary/25 text-primary border border-primary/30 hover:border-primary/50 font-semibold text-xs gap-2 transition-all"
                variant="ghost"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    <LogIn className="h-3.5 w-3.5" />
                    Sign in
                  </>
                )}
              </Button>
            )}
          </motion.div>
        </div>
      </div>
    </header>
  );
}
