import margheritaPizza from "@/assets/food/margherita-pizza.jpg";
import spaghettiCarbonara from "@/assets/food/spaghetti-carbonara.jpg";
import mushroomRisotto from "@/assets/food/mushroom-risotto.jpg";
import lasagnaBolognese from "@/assets/food/lasagna-bolognese.jpg";
import coqAuVin from "@/assets/food/coq-au-vin.jpg";
import ratatouille from "@/assets/food/ratatouille.jpg";
import frenchOnionSoup from "@/assets/food/french-onion-soup.jpg";
import cremeBrulee from "@/assets/food/creme-brulee.jpg";
import kungPaoChicken from "@/assets/food/kung-pao-chicken.jpg";
import vegHakkaNoodles from "@/assets/food/veg-hakka-noodles.jpg";
import prawnDimSum from "@/assets/food/prawn-dim-sum.jpg";
import mapoTofu from "@/assets/food/mapo-tofu.jpg";
import bibimbap from "@/assets/food/bibimbap.jpg";
import koreanFriedChicken from "@/assets/food/korean-fried-chicken.jpg";
import beefBulgogi from "@/assets/food/beef-bulgogi.jpg";
import tteokbokki from "@/assets/food/tteokbokki.jpg";
import orangeJuice from "@/assets/food/orange-juice.jpg";
import watermelonMint from "@/assets/food/watermelon-mint.jpg";
import mangoSmoothie from "@/assets/food/mango-smoothie.jpg";
import classicCola from "@/assets/food/classic-cola.jpg";
import blueLagoon from "@/assets/food/blue-lagoon.jpg";
import icedLemonTea from "@/assets/food/iced-lemon-tea.jpg";

/** Bundled food photos, referenced from menu items by key so saved data survives rebuilds. */
export const FOOD_IMAGES: Record<string, string> = {
  "margherita-pizza": margheritaPizza,
  "spaghetti-carbonara": spaghettiCarbonara,
  "mushroom-risotto": mushroomRisotto,
  "lasagna-bolognese": lasagnaBolognese,
  "coq-au-vin": coqAuVin,
  ratatouille,
  "french-onion-soup": frenchOnionSoup,
  "creme-brulee": cremeBrulee,
  "kung-pao-chicken": kungPaoChicken,
  "veg-hakka-noodles": vegHakkaNoodles,
  "prawn-dim-sum": prawnDimSum,
  "mapo-tofu": mapoTofu,
  bibimbap,
  "korean-fried-chicken": koreanFriedChicken,
  "beef-bulgogi": beefBulgogi,
  tteokbokki,
  "orange-juice": orangeJuice,
  "watermelon-mint": watermelonMint,
  "mango-smoothie": mangoSmoothie,
  "classic-cola": classicCola,
  "blue-lagoon": blueLagoon,
  "iced-lemon-tea": icedLemonTea,
};

export function resolveImage(image: string): string {
  return FOOD_IMAGES[image] ?? image;
}
