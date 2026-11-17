import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ChefHat, ConciergeBell, KeyRound, ShieldCheck, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import interior from "@/assets/restaurant-interior.jpg";
import { Logo } from "@/components/pos/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DEMO_STAFF } from "@/data/staff";
import { ROLE_HOME } from "@/lib/nav";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";
import { usePos } from "@/store/pos-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Staff Sign In — HungryFork POS" },
      { name: "description", content: "Sign in to HungryFork as a waiter, chef or admin to manage orders, kitchen tickets, tables and the menu." },
      { property: "og:title", content: "Staff Sign In — HungryFork POS" },
      { property: "og:description", content: "Waiter, chef and admin access to the HungryFork restaurant POS." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

const ROLES: {
  role: Role;
  title: string;
  blurb: string;
  icon: typeof ChefHat;
  idLabel: string;
  idPlaceholder: string;
  secretLabel: string;
  secretType: "password";
  heading: string;
}[] = [
  { role: "waiter", title: "Waiter", blurb: "Take orders & serve tables", icon: ConciergeBell, idLabel: "Staff ID", idPlaceholder: "W-101", secretLabel: "4-digit PIN", secretType: "password", heading: "Floor service sign in" },
  { role: "chef", title: "Chef", blurb: "Run the kitchen line", icon: ChefHat, idLabel: "Kitchen ID", idPlaceholder: "K-201", secretLabel: "4-digit PIN", secretType: "password", heading: "Kitchen sign in" },
  { role: "admin", title: "Admin", blurb: "Menu, reports & settings", icon: ShieldCheck, idLabel: "Work email", idPlaceholder: "admin@hungryfork.in", secretLabel: "Password", secretType: "password", heading: "Administrator sign in" },
];

function LoginPage() {
  const { actions } = usePos();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("waiter");
  const [id, setId] = useState(DEMO_STAFF.waiter.id);
  const [secret, setSecret] = useState(DEMO_STAFF.waiter.secret);
  const [station, setStation] = useState("Hot line");
  const [error, setError] = useState<string | null>(null);
  const current = ROLES.find((r) => r.role === role)!;

  const pickRole = (r: Role) => {
    setRole(r);
    setId(DEMO_STAFF[r].id);
    setSecret(DEMO_STAFF[r].secret);
    setError(null);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const staff = DEMO_STAFF[role];
    if (id.trim().toLowerCase() !== staff.id.toLowerCase() || secret !== staff.secret) {
      setError(`That ${current.idLabel.toLowerCase()} and ${current.secretLabel.toLowerCase()} don't match.`);
      return;
    }
    actions.login({ role, name: staff.name });
    toast.success(`Welcome, ${staff.name.split(" ")[0]}!`, {
      description: role === "chef" ? `Station: ${station}` : undefined,
    });
    navigate({ to: ROLE_HOME[role] });
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      {/* Visual panel */}
      <section className="relative hidden overflow-hidden lg:block">
        <img src={interior} alt="HungryFork dining room with the open kitchen" width={1280} height={1600} className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo />
          <div className="max-w-lg animate-fade-up">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-background/50 px-3 py-1 text-xs font-semibold text-primary backdrop-blur">
              <Sparkles className="size-3.5" /> Italian · French · Chinese · Korean
            </p>
            <h1 className="text-5xl font-semibold leading-[1.05] xl:text-6xl">
              Every table, every ticket, <span className="text-gradient-primary">perfectly timed.</span>
            </h1>
            <p className="mt-4 text-base text-foreground/80">
              HungryFork brings the floor, the pass and the back office together in one calm, fast workspace.
            </p>
          </div>
        </div>
      </section>

      {/* Form panel */}
      <section className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Staff portal</p>
          <h2 className="mt-1 text-3xl font-semibold sm:text-4xl">Who's signing in?</h2>
          <p className="mt-1 text-sm text-muted-foreground">Choose your role to open the right workspace.</p>

          <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3" role="tablist" aria-label="Staff role">
            {ROLES.map((r) => {
              const active = r.role === role;
              return (
                <button
                  key={r.role}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => pickRole(r.role)}
                  className={cn(
                    "group flex flex-col items-start gap-2 rounded-2xl border p-3 text-left transition-all duration-300 sm:p-4",
                    active ? "border-primary bg-primary/10 shadow-glow" : "bg-card hover:-translate-y-0.5 hover:border-primary/40",
                  )}
                >
                  <span className={cn("grid size-10 place-items-center rounded-xl transition-colors", active ? "bg-gradient-primary text-primary-foreground" : "bg-secondary text-primary")}>
                    <r.icon className="size-5" />
                  </span>
                  <span className="font-semibold">{r.title}</span>
                  <span className="hidden text-xs text-muted-foreground sm:block">{r.blurb}</span>
                </button>
              );
            })}
          </div>

          <form key={role} onSubmit={submit} className="mt-6 animate-fade-up space-y-4 rounded-3xl border bg-card p-5 shadow-card sm:p-6">
            <div className="flex items-center gap-2">
              <current.icon className="size-5 text-primary" />
              <h3 className="text-xl font-semibold">{current.heading}</h3>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="staff-id">{current.idLabel}</Label>
              <Input id="staff-id" value={id} onChange={(e) => setId(e.target.value)} placeholder={current.idPlaceholder} autoComplete="username" className="h-11 rounded-xl bg-surface" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="staff-secret">{current.secretLabel}</Label>
              <Input
                id="staff-secret"
                type={current.secretType}
                inputMode={role === "admin" ? undefined : "numeric"}
                maxLength={role === "admin" ? 64 : 4}
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                autoComplete="current-password"
                className={cn("h-11 rounded-xl bg-surface", role !== "admin" && "tracking-[0.5em]")}
              />
            </div>
            {role === "chef" && (
              <div className="space-y-1.5">
                <Label>Kitchen station</Label>
                <Select value={station} onValueChange={setStation}>
                  <SelectTrigger className="h-11 rounded-xl bg-surface"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Hot line", "Grill", "Wok station", "Pastry", "Beverage bar"].map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            {error && <p className="text-sm font-medium text-destructive">{error}</p>}
            <Button type="submit" variant="premium" size="lg" className="w-full">
              Sign in as {current.title} <ArrowRight />
            </Button>
            <p className="flex items-center gap-2 rounded-xl bg-surface px-3 py-2 text-xs text-muted-foreground">
              <KeyRound className="size-3.5 shrink-0 text-primary" />
              Demo: {DEMO_STAFF[role].id} / {DEMO_STAFF[role].secret}
            </p>
          </form>
        </div>
      </section>
    </div>
  );
}
