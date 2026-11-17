import type { MenuItem } from "@/lib/types";

export const SEED_MENU: MenuItem[] = [
  // Italian
  { id: "it-1", name: "Margherita Pizza", description: "Wood-fired Neapolitan crust, San Marzano tomato, fior di latte and fresh basil.", price: 545, cuisine: "Italian", isVeg: true, image: "margherita-pizza", available: true, prepTime: 14, rating: 4.8, bestseller: true },
  { id: "it-2", name: "Spaghetti Carbonara", description: "Bronze-cut spaghetti, crispy pancetta, egg yolk, pecorino and cracked pepper.", price: 625, cuisine: "Italian", isVeg: false, image: "spaghetti-carbonara", available: true, prepTime: 16, rating: 4.7 },
  { id: "it-3", name: "Porcini Mushroom Risotto", description: "Slow-stirred arborio, porcini, aged parmesan and thyme butter.", price: 590, cuisine: "Italian", isVeg: true, image: "mushroom-risotto", available: true, prepTime: 22, rating: 4.6 },
  { id: "it-4", name: "Lasagna Bolognese", description: "Seven layers of fresh pasta, slow-cooked lamb ragù and béchamel.", price: 675, cuisine: "Italian", isVeg: false, image: "lasagna-bolognese", available: true, prepTime: 18, rating: 4.8, bestseller: true },
  // French
  { id: "fr-1", name: "Coq au Vin", description: "Chicken braised in Burgundy wine with pearl onions, mushrooms and lardons.", price: 845, cuisine: "French", isVeg: false, image: "coq-au-vin", available: true, prepTime: 25, rating: 4.7 },
  { id: "fr-2", name: "Provençal Ratatouille", description: "Confit tian of zucchini, aubergine, tomato and pepper with herbes de Provence.", price: 520, cuisine: "French", isVeg: true, image: "ratatouille", available: true, prepTime: 15, rating: 4.5 },
  { id: "fr-3", name: "French Onion Soup", description: "Caramelised onion in vegetable stock under a bubbling gruyère crouton.", price: 395, cuisine: "French", isVeg: true, image: "french-onion-soup", available: true, prepTime: 12, rating: 4.6 },
  { id: "fr-4", name: "Vanilla Crème Brûlée", description: "Madagascar vanilla custard (contains egg), torched sugar crust, raspberries.", price: 365, cuisine: "French", isVeg: false, image: "creme-brulee", available: true, prepTime: 8, rating: 4.9, bestseller: true },
  // Chinese
  { id: "cn-1", name: "Kung Pao Chicken", description: "Wok-tossed chicken, roasted peanuts, dried chillies and Sichuan pepper.", price: 495, cuisine: "Chinese", isVeg: false, image: "kung-pao-chicken", available: true, prepTime: 14, rating: 4.7, spicy: true },
  { id: "cn-2", name: "Veg Hakka Noodles", description: "Hand-pulled noodles, crunchy garden vegetables, soy and spring onion.", price: 345, cuisine: "Chinese", isVeg: true, image: "veg-hakka-noodles", available: true, prepTime: 10, rating: 4.4 },
  { id: "cn-3", name: "Prawn Har Gow", description: "Four crystal-skin steamed dumplings filled with tiger prawn and bamboo shoot.", price: 465, cuisine: "Chinese", isVeg: false, image: "prawn-dim-sum", available: true, prepTime: 12, rating: 4.8 },
  { id: "cn-4", name: "Mapo Tofu", description: "Silken tofu and mushroom mince in fiery doubanjiang chilli sauce.", price: 395, cuisine: "Chinese", isVeg: true, image: "mapo-tofu", available: true, prepTime: 12, rating: 4.5, spicy: true },
  // Korean
  { id: "kr-1", name: "Dolsot Bibimbap", description: "Sizzling stone-pot rice, seasoned vegetables, shiitake, fried egg and gochujang.", price: 525, cuisine: "Korean", isVeg: false, image: "bibimbap", available: true, prepTime: 15, rating: 4.7 },
  { id: "kr-2", name: "Korean Fried Chicken", description: "Double-fried crispy chicken glazed in sweet & spicy yangnyeom sauce.", price: 575, cuisine: "Korean", isVeg: false, image: "korean-fried-chicken", available: true, prepTime: 18, rating: 4.9, spicy: true, bestseller: true },
  { id: "kr-3", name: "Beef Bulgogi", description: "Pear-marinated ribeye grilled on a sizzler with onions and steamed rice.", price: 795, cuisine: "Korean", isVeg: false, image: "beef-bulgogi", available: true, prepTime: 16, rating: 4.6 },
  { id: "kr-4", name: "Tteokbokki", description: "Chewy rice cakes simmered in a sticky gochujang sauce with sesame.", price: 365, cuisine: "Korean", isVeg: true, image: "tteokbokki", available: true, prepTime: 10, rating: 4.4, spicy: true },
  // Juices
  { id: "ju-1", name: "Fresh Orange Juice", description: "Cold-pressed Nagpur oranges, served chilled with no added sugar.", price: 185, cuisine: "Juices", isVeg: true, image: "orange-juice", available: true, prepTime: 4, rating: 4.6 },
  { id: "ju-2", name: "Watermelon Mint Cooler", description: "Fresh watermelon blended with mint, lime and a pinch of black salt.", price: 175, cuisine: "Juices", isVeg: true, image: "watermelon-mint", available: true, prepTime: 4, rating: 4.7 },
  { id: "ju-3", name: "Alphonso Mango Smoothie", description: "Ratnagiri Alphonso mango, yoghurt and honey, blended thick.", price: 225, cuisine: "Juices", isVeg: true, image: "mango-smoothie", available: true, prepTime: 5, rating: 4.8, bestseller: true },
  // Cool drinks
  { id: "cd-1", name: "Classic Cola", description: "Ice-cold cola over cubed ice with a twist of lemon.", price: 120, cuisine: "Cool Drinks", isVeg: true, image: "classic-cola", available: true, prepTime: 2, rating: 4.3 },
  { id: "cd-2", name: "Blue Lagoon Mocktail", description: "Blue curaçao syrup, lemonade and soda with a citrus wheel.", price: 210, cuisine: "Cool Drinks", isVeg: true, image: "blue-lagoon", available: true, prepTime: 4, rating: 4.5 },
  { id: "cd-3", name: "Iced Lemon Tea", description: "Darjeeling black tea, fresh lemon and mint, shaken over ice.", price: 160, cuisine: "Cool Drinks", isVeg: true, image: "iced-lemon-tea", available: true, prepTime: 3, rating: 4.4 },
];
