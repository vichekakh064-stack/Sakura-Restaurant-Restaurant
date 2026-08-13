import { db } from "./firebase";
import { collection, addDoc } from "firebase/firestore";

const items = [
  // ==================== 1. BENTO SETS ====================
  {
    name: "Pork Shogayaki Bento",
    category: "Bento",
    price: 19.0,
    description:
      "Tender sliced pork sautéed with ginger sauce, served with steamed rice, tamago, potato salad, and fresh fruits.",
    imageUrl: "/assets/pork-bento.jpg",
  },
  {
    name: "Deluxe Shrimp Tempura Bento",
    category: "Bento",
    price: 23.0,
    description:
      "Crispy fried shrimp tempura served with fresh garden salad, kimchi, rice, miso soup, and fruit.",
    imageUrl: "/assets/tempura-deluxe-bento.jpg",
  },
  {
    name: "Tempura & Roll Combo Bento",
    category: "Bento",
    price: 24.0,
    description:
      "Combination bento featuring crispy tempura, California rolls, warm miso soup, and green salad.",
    imageUrl: "/assets/tempura-sushi-bento.jpg",
  },

  // ==================== 2. SUSHI & ROLLS ====================
  {
    name: "Assorted Maki Roll Platter",
    category: "Sushi",
    price: 14.0,
    description:
      "A combination of fresh salmon, tuna, and cucumber maki rolls served with ginger and wasabi.",
    imageUrl: "/assets/assorted-maki-rolls.jpg",
  },
  {
    name: "Kani Maki Roll",
    category: "Sushi",
    price: 6.0,
    description:
      "Classic Japanese sushi roll filled with fresh crab stick and seasoned rice wrapped in nori.",
    imageUrl: "/assets/kani-maki-roll.jpg",
  },
  {
    name: "Assorted Temaki Hand Rolls",
    category: "Sushi",
    price: 12.0,
    description:
      "Cone-shaped nori hand rolls filled with fresh avocado, carrots, cucumbers, and fish.",
    imageUrl: "/assets/temaki-hand-rolls.jpg",
  },
  {
    name: "California Tobiko Roll",
    category: "Sushi",
    price: 11.0,
    description:
      "Popular sushi roll filled with crab stick, avocado, and cucumber, topped with crunchy orange tobiko.",
    imageUrl: "/assets/california-roll.jpg",
  },
  {
    name: "Traditional Futomaki Roll",
    category: "Sushi",
    price: 10.0,
    description:
      "Thick sushi roll filled with tamago, cucumber, crab stick, and seasoned vegetables.",
    imageUrl: "/assets/futomaki-roll.jpg",
  },
  {
    name: "Tuna Tekka Maki",
    category: "Sushi",
    price: 8.5,
    description:
      "Traditional thin sushi roll filled with fresh raw red tuna and sushi rice.",
    imageUrl: "/assets/tuna-tekka-maki.jpg",
  },

  // ==================== 3. SASHIMI ====================
  {
    name: "Deluxe Assorted Sashimi Platter",
    category: "Sashimi",
    price: 28.0,
    description:
      "Premium selection of fresh raw fish including salmon, tuna, snapper, and yellowtail.",
    imageUrl: "/assets/assorted-sashimi-platter.jpg",
  },
  {
    name: "Fresh Salmon Sashimi",
    category: "Sashimi",
    price: 15.0,
    description:
      "Thickly sliced fresh Norwegian salmon served with soy sauce and authentic wasabi.",
    imageUrl: "/assets/salmon-sashimi.jpg",
  },
  {
    name: "Komochi Nishin Sashimi",
    category: "Sashimi",
    price: 14.0,
    description:
      "Pickled herring with crunchy capelin roe served chilled over crushed ice.",
    imageUrl: "/assets/komochi-nishin-sashimi.jpg",
  },

  // ==================== 4. COCKTAILS ====================
  {
    name: "Pink Grapefruit Paloma",
    category: "Cocktails",
    price: 9.0,
    description:
      "Refreshing pink grapefruit and citrus cocktail with a salted rim and fresh lime wedge.",
    imageUrl: "/assets/pink-citrus-cocktail.jpg",
  },
  {
    name: "Strawberry Daiquiri Coupe",
    category: "Cocktails",
    price: 9.5,
    description:
      "Elegant strawberry cocktail served in a classic coupe glass garnished with a fresh strawberry.",
    imageUrl: "/assets/strawberry-coupe-cocktail.jpg",
  },
  {
    name: "Cucumber Mint Refresher",
    category: "Cocktails",
    price: 8.0,
    description:
      "Cooling botanical cocktail made with fresh cucumber slices, lime, and garden herbs.",
    imageUrl: "/assets/cucumber-mint-cocktail.jpg",
  },
  {
    name: "Classic Mint Mojito",
    category: "Cocktails",
    price: 8.5,
    description:
      "Traditional rum cocktail muddled with fresh mint leaves, lime juice, cane sugar, and soda water.",
    imageUrl: "/assets/classic-mojito.jpg",
  },
  {
    name: "Blue Hawaii Tropical Cocktail",
    category: "Cocktails",
    price: 9.5,
    description:
      "Vibrant tropical blue cocktail garnished with a pineapple wedge, cherry, and paper umbrella.",
    imageUrl: "/assets/blue-hawaii.jpg",
  },
  {
    name: "Blue Ocean Margarita",
    category: "Cocktails",
    price: 9.0,
    description:
      "Electric blue margarita with a sugar-salted rim served with fresh lime wedges.",
    imageUrl: "/assets/blue-margarita.jpg",
  },
  {
    name: "Classic Salted Lime Margarita",
    category: "Cocktails",
    price: 8.5,
    description:
      "Traditional tequila margarita balanced with fresh lime juice and a coarse salt rim.",
    imageUrl: "/assets/classic-margarita.jpg",
  },
  {
    name: "Blue Lagoon Mojito",
    category: "Cocktails",
    price: 8.5,
    description:
      "Vibrant blue tropical cocktail muddled with fresh mint, lime, and citrus orange.",
    imageUrl: "/assets/blue-curacao-mojito.jpg",
  },
  {
    name: "Passion Fruit Martini",
    category: "Cocktails",
    price: 9.5,
    description:
      "Exotic martini blend with fresh passion fruit puree, vanilla, and prosecco sidecar.",
    imageUrl: "/assets/passion-fruit-martini.jpg",
  },
  {
    name: "Classic Manhattan Cocktail",
    category: "Cocktails",
    price: 10.0,
    description:
      "Sophisticated cocktail made with whiskey, sweet vermouth, garnished with a cherry and orange peel.",
    imageUrl: "/assets/manhattan-cocktail.jpg",
  },

  // ==================== 5. BEVERAGES ====================
  {
    name: "Cambodia Premium Water",
    category: "Beverages",
    price: 1.0,
    description:
      "Pure and crisp purified drinking water filtered with European standards.",
    imageUrl: "/assets/cambodia-water.jpg",
  },
  {
    name: "Kulen Natural Mineral Water",
    category: "Beverages",
    price: 1.5,
    description:
      "Natural mineral water sourced from Phnom Kulen, rich in natural minerals.",
    imageUrl: "/assets/kulen-mineral-water.jpg",
  },
  {
    name: "Hi-Tech Purified Water",
    category: "Beverages",
    price: 1.0,
    description:
      "Clean and safe purified drinking water in a convenient 500ml bottle.",
    imageUrl: "/assets/hitech-water.jpg",
  },
  {
    name: "Sprite Can",
    category: "Beverages",
    price: 1.5,
    description:
      "Refreshing lemon-lime flavored carbonated soft drink served chilled.",
    imageUrl: "/assets/sprite-can.jpg",
  },
  {
    name: "Pepsi Can",
    category: "Beverages",
    price: 1.5,
    description: "Classic sweet and fizzy cola soft drink served ice-cold.",
    imageUrl: "/assets/pepsi-can.jpg",
  },
  {
    name: "Favrito Sparkling Soda",
    category: "Beverages",
    price: 1.5,
    description:
      "Extra fizzy sparkling soda water, perfect as a mixer or refreshing drink.",
    imageUrl: "/assets/soda-water.jpg",
  },

  // ==================== 6. SERVICES ====================
  {
    name: "Private Fine Dining Service",
    category: "Services",
    price: 50.0,
    description:
      "Exclusive personal waiter and dedicated table service for your special event.",
    imageUrl: "/assets/fine-dining-service.jpg",
  },
];

export async function seedDatabase() {
  try {
    const menuRef = collection(db, "menu_items");
    for (const item of items) {
      await addDoc(menuRef, item);
    }
    console.log("Categorized menu items uploaded successfully!");
    alert("Uploaded all items organized by categories successfully!");
  } catch (error) {
    console.error("Error seeding data: ", error);
    alert("Error uploading items: " + error.message);
  }
}
