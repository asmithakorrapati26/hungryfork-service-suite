import { createFileRoute } from "@tanstack/react-router";
import { CircleCheck, CircleOff, ClipboardList, ImagePlus, Pencil, Plus, Search } from "lucide-react";
import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/pos/PageHeader";
import { StatCard } from "@/components/pos/StatCard";
import { VegBadge } from "@/components/pos/VegBadge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { resolveImage } from "@/data/food-images";
import { formatINR } from "@/lib/pricing";
import { CUISINES, type Cuisine, type MenuItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { usePos } from "@/store/pos-store";

export const Route = createFileRoute("/_pos/menu-management")({
  head: () => ({
    meta: [
      { title: "Menu Management — HungryFork POS" },
      { name: "description", content: "Add, edit and disable HungryFork dishes and drinks, with photos, prices and veg marks." },
      { property: "og:title", content: "Menu Management — HungryFork POS" },
      { property: "og:description", content: "Manage the HungryFork menu: add, edit and disable items." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MenuManagementPage,
});

type FormState = {
  name: string;
  description: string;
  price: string;
  cuisine: Cuisine;
  isVeg: boolean;
  prepTime: string;
  image: string;
  available: boolean;
};

const EMPTY: FormState = { name: "", description: "", price: "", cuisine: "Italian", isVeg: true, prepTime: "15", image: "", available: true };

function toForm(m: MenuItem): FormState {
  return { name: m.name, description: m.description, price: String(m.price), cuisine: m.cuisine, isVeg: m.isVeg, prepTime: String(m.prepTime), image: m.image, available: m.available };
}

function ItemDialog({ open, onOpenChange, editing }: { open: boolean; onOpenChange: (o: boolean) => void; editing: MenuItem | null }) {
  const { actions } = usePos();
  const [form, setForm] = useState<FormState>(editing ? toForm(editing) : EMPTY);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) return setError("Please choose a photo under 1.5 MB.");
    const reader = new FileReader();
    reader.onload = () => set("image", String(reader.result));
    reader.readAsDataURL(file);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const price = Number(form.price);
    const prepTime = Number(form.prepTime);
    if (form.name.trim().length < 2) return setError("Enter a dish name.");
    if (!Number.isFinite(price) || price <= 0) return setError("Enter a price above ₹0.");
    if (!form.image) return setError("Every dish needs its own photo.");
    const data = {
      name: form.name.trim(),
      description: form.description.trim() || "Freshly prepared by the HungryFork kitchen.",
      price,
      cuisine: form.cuisine,
      isVeg: form.isVeg,
      prepTime: Number.isFinite(prepTime) && prepTime > 0 ? prepTime : 15,
      image: form.image,
      available: form.available,
    };
    if (editing) {
      actions.updateMenuItem({ ...editing, ...data });
      toast.success(`${data.name} updated`);
    } else {
      actions.addMenuItem({ ...data, rating: 4.5 });
      toast.success(`${data.name} added to the menu`);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-lg overflow-y-auto rounded-3xl border bg-card" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">{editing ? "Edit item" : "Add menu item"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="flex gap-4">
            <label className="group relative grid size-28 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-2xl border-2 border-dashed bg-surface transition hover:border-primary">
              {form.image ? (
                <img src={resolveImage(form.image)} alt="Dish preview" className="size-full object-cover" />
              ) : (
                <span className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
                  <ImagePlus className="size-6 text-primary" /> Upload photo
                </span>
              )}
              <input type="file" accept="image/*" className="sr-only" onChange={onFile} />
            </label>
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="img-url">Or paste a photo link</Label>
              <Input
                id="img-url"
                value={form.image.startsWith("data:") ? "" : resolveImage(form.image) === form.image ? form.image : ""}
                onChange={(e) => set("image", e.target.value)}
                placeholder="https://…"
                className="rounded-xl bg-surface"
              />
              <p className="text-xs text-muted-foreground">Tap the box to upload from this device.</p>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="name">Dish name</Label>
            <Input id="name" value={form.name} onChange={(e) => set("name", e.target.value)} className="rounded-xl bg-surface" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="desc">Description</Label>
            <Textarea id="desc" rows={2} value={form.description} onChange={(e) => set("description", e.target.value)} className="rounded-xl bg-surface" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="price">Price (₹)</Label>
              <Input id="price" type="number" min={1} value={form.price} onChange={(e) => set("price", e.target.value)} className="rounded-xl bg-surface" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prep">Prep time (min)</Label>
              <Input id="prep" type="number" min={1} value={form.prepTime} onChange={(e) => set("prepTime", e.target.value)} className="rounded-xl bg-surface" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Category</Label>
            <Select value={form.cuisine} onValueChange={(v) => set("cuisine", v as Cuisine)}>
              <SelectTrigger className="rounded-xl bg-surface"><SelectValue /></SelectTrigger>
              <SelectContent>
                {CUISINES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex gap-1 rounded-xl border bg-surface p-1">
              {[true, false].map((veg) => (
                <button
                  key={String(veg)}
                  type="button"
                  onClick={() => set("isVeg", veg)}
                  className={cn("flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold", form.isVeg === veg ? "bg-secondary" : "text-muted-foreground")}
                >
                  <VegBadge isVeg={veg} /> {veg ? "Veg" : "Non-veg"}
                </button>
              ))}
            </div>
            <label className="flex items-center justify-between gap-2 rounded-xl border bg-surface px-3 text-sm font-semibold">
              Available
              <Switch checked={form.available} onCheckedChange={(v) => set("available", v)} />
            </label>
          </div>
          {error && <p className="text-sm font-medium text-destructive">{error}</p>}
          <Button type="submit" variant="premium" size="lg" className="w-full">
            {editing ? "Save changes" : "Add to menu"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function MenuManagementPage() {
  const { state, actions } = usePos();
  const [query, setQuery] = useState("");
  const [cuisine, setCuisine] = useState<Cuisine | "All">("All");
  const [dialog, setDialog] = useState<{ open: boolean; editing: MenuItem | null; key: number }>({ open: false, editing: null, key: 0 });

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.menu.filter((m) => (cuisine === "All" || m.cuisine === cuisine) && (!q || m.name.toLowerCase().includes(q)));
  }, [state.menu, query, cuisine]);

  const available = state.menu.filter((m) => m.available).length;
  const openDialog = (editing: MenuItem | null) => setDialog((d) => ({ open: true, editing, key: d.key + 1 }));

  return (
    <>
      <PageHeader
        eyebrow="Back office"
        title="Menu management"
        description="Add new dishes, update prices and switch items off when they run out."
        actions={<Button variant="premium" onClick={() => openDialog(null)}><Plus /> Add item</Button>}
      />
      <div className="mb-6 grid grid-cols-3 gap-3 sm:gap-4">
        <StatCard index={0} label="Menu items" value={state.menu.length} icon={ClipboardList} />
        <StatCard index={1} label="Available" value={available} icon={CircleCheck} tone="success" />
        <StatCard index={2} label="Disabled" value={state.menu.length - available} icon={CircleOff} tone="destructive" />
      </div>

      <div className="mb-5 flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search menu items" className="h-11 rounded-xl bg-surface pl-10" />
        </div>
        <Select value={cuisine} onValueChange={(v) => setCuisine(v as Cuisine | "All")}>
          <SelectTrigger className="h-11 rounded-xl bg-surface md:w-56"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All categories</SelectItem>
            {CUISINES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-hidden rounded-3xl border bg-card shadow-card">
        {items.map((m, i) => (
          <div
            key={m.id}
            className={cn("flex animate-fade-up items-center gap-3 px-3 py-3 transition-colors hover:bg-secondary/50 sm:gap-4 sm:px-5", i > 0 && "border-t", !m.available && "opacity-60")}
            style={{ animationDelay: `${Math.min(i, 15) * 25}ms` }}
          >
            <img src={resolveImage(m.image)} alt={m.name} loading="lazy" width={816} height={816} className={cn("size-14 shrink-0 rounded-2xl object-cover sm:size-16", !m.available && "grayscale")} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <VegBadge isVeg={m.isVeg} />
                <p className="truncate font-semibold">{m.name}</p>
              </div>
              <p className="truncate text-xs text-muted-foreground">{m.cuisine} · {m.prepTime} min<span className="hidden sm:inline"> · {m.description}</span></p>
            </div>
            <span className="hidden w-20 text-right font-display font-semibold text-primary sm:block">{formatINR(m.price)}</span>
            <label className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
              <span className="hidden md:inline">{m.available ? "On" : "Off"}</span>
              <Switch
                checked={m.available}
                onCheckedChange={() => {
                  actions.toggleMenuItem(m.id);
                  toast(`${m.name} ${m.available ? "disabled" : "enabled"}`);
                }}
                aria-label={`${m.available ? "Disable" : "Enable"} ${m.name}`}
              />
            </label>
            <Button variant="ghost" size="icon" onClick={() => openDialog(m)} aria-label={`Edit ${m.name}`}>
              <Pencil />
            </Button>
          </div>
        ))}
        {items.length === 0 && <p className="px-5 py-10 text-center text-sm text-muted-foreground">No items match.</p>}
      </div>

      <ItemDialog key={dialog.key} open={dialog.open} editing={dialog.editing} onOpenChange={(open) => setDialog((d) => ({ ...d, open }))} />
    </>
  );
}
