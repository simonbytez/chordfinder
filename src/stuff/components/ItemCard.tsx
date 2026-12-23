"use client";

import {
  Armchair, Bike, BookOpen, Camera, Car, CookingPot, Drill, Gem, Guitar, Heart, Package, Palette, Paperclip, Refrigerator, Shirt, Shovel, Tv, Trophy, ToyBrick, type LucideIcon,
} from "lucide-react";
import { useAddress } from "@stuff/lib/address";
import { statusLabel } from "@stuff/lib/categories";
import { latest, placeName, worth } from "@stuff/lib/items";
import { country, money } from "@stuff/lib/money";
import { usePhoto } from "@stuff/lib/photos";
import { setting, useStuff } from "@stuff/lib/store";
import type { Item } from "@stuff/lib/types";

const ICONS: Record<string, LucideIcon> = {
  Electronics: Tv, Kitchen: CookingPot, Appliances: Refrigerator, Furniture: Armchair, Tools: Drill, Garden: Shovel, Clothing: Shirt,
  "Jewelry & watches": Gem, "Books & media": BookOpen, "Music gear": Guitar, "Games & toys": ToyBrick, "Sports & outdoors": Bike,
  Collectibles: Trophy, "Art & decor": Palette, "Vehicles & parts": Car, Office: Paperclip,
};

export function CategoryIcon({ category, className }: { category: string; className?: string }) {
  const Icon = ICONS[category] ?? Package;
  return <Icon className={className} aria-hidden />;
}

export function useCurrency(): string {
  return country(setting(useStuff().settings, "country")).currency;
}

export function Money({ n }: { n: number }) {
  return <>{money(n, useCurrency())}</>;
}

/** An item's cover, or its category's picture when it has none. */
export function Photo({ item, size = "thumb", className = "", fit = "object-cover" }: { item: Pick<Item, "photos" | "category" | "name">; size?: "thumb" | "full"; className?: string; fit?: string }) {
  return <PhotoById id={item.photos[0]} alt={item.name} category={item.category} size={size} className={className} fit={fit} />;
}

export function PhotoById({ id, alt, category = "", size = "thumb", className = "", fit = "object-cover" }: { id?: string; alt: string; category?: string; size?: "thumb" | "full"; className?: string; fit?: string }) {
  const small = usePhoto(id, "thumb");
  const big = usePhoto(size === "full" ? id : undefined, "full");
  const url = (size === "full" && big.url) || small.url;
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element -- a blob from this device
    return <img src={url} alt={alt} className={`size-full ${fit} ${className}`} />;
  }
  const waiting = id && small.state === "loading";
  return (
    <span className={`grid size-full place-items-center bg-sunk text-muted/60 ${waiting ? "animate-pulse" : ""} ${className}`}>
      {!waiting && (id ? <Camera className="size-1/4 max-w-10" aria-label="This photo is still on another device" /> : <CategoryIcon category={category} className="size-1/3 max-w-14 stroke-[1.25]" />)}
    </span>
  );
}

/** Opens an item over whatever page this is, with the back button closing it. */
export function useItemHref() {
  const params = useAddress();
  return (id: string) => {
    const next = new URLSearchParams(params.toString());
    next.set("item", id);
    return `?${next}`;
  };
}

export function openItem(id: string) {
  const url = new URL(window.location.href);
  url.searchParams.set("item", id);
  window.history.pushState({ magpieItem: true }, "", url);
}

export function ItemLink({ id, children, className }: { id: string; children: React.ReactNode; className?: string }) {
  const href = useItemHref();
  return (
    <a href={href(id)} className={className} onClick={(e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      openItem(id);
    }}>{children}</a>
  );
}

export function ItemCard({ item, picking, picked, onPick }: { item: Item; picking: boolean; picked: boolean; onPick: () => void }) {
  const { places } = useStuff();
  const w = worth(item);
  const where = item.status === "lent" ? `Lent to ${item.lentTo || "someone"}` : item.status !== "have" ? statusLabel(item.status) : placeName(places, item.placeId);
  const body = <>
    <span className="relative block aspect-square overflow-hidden rounded-xl border border-line bg-sunk">
      <Photo item={item} className="transition-transform duration-300 group-hover:scale-[1.03]" />
      {w !== null && <span className="price-tag absolute bottom-2 left-2 text-[1.05rem]"><Money n={w} /></span>}
      {item.fav && <Heart className="absolute top-2 right-2 size-5 fill-bad stroke-white" aria-label="Favorite" />}
      {picking && <span className={`absolute top-2 left-2 grid size-7 place-items-center rounded-lg border-2 text-sm font-bold ${picked ? "border-wing bg-wing text-on-wing" : "border-white bg-black/30"}`}>{picked && "✓"}</span>}
    </span>
    <span className="mt-2 line-clamp-2 leading-snug font-semibold">{item.name || "Unnamed"}{item.qty > 1 && <span className="font-normal text-muted"> × {item.qty}</span>}</span>
    <span className="block truncate text-sm text-muted">{where || (latest(item) ? item.category : item.category || "No price yet")}</span>
  </>;
  return picking
    ? <button type="button" aria-pressed={picked} onClick={onPick} className="group block w-full rounded-xl text-left">{body}</button>
    : <ItemLink id={item.id} className="group block rounded-xl">{body}</ItemLink>;
}
