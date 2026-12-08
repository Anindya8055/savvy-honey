// Savvy Honey — business configuration. EVERYTHING here that is marked TBC is a placeholder to be confirmed by the business.
// Nothing in this file is a verified commercial fact unless stated.
export const CONFIG = {
  brand: { name: "SAVVY HONEY", product: "FOREST WILD HONEY", tagline: "Nature, thoughtfully gathered.", netWeight: "500 g" },
  product: {
    id: "forest-wild-honey-500g",
    name: "Forest Wild Honey",
    size: "500 g",
    // PRICE: not provided. Until a real price is set, the site shows a clearly labelled DEMO price so the cart can be demonstrated.
    price: { amount: null, currency: "BDT", symbol: "৳", demoAmount: 1000 },   // set amount to the real price; leave null to keep the demo price badge
    maxPerOrder: 10,
    // Sizes. amount: null = DEMO price (clearly labelled). Set real amounts when confirmed.
    sizes: [
      { id: "250g", label: "250 g", amount: null, demoAmount: 600, hasImages: true, images: [["photo-250g", "front"]] },
      { id: "500g", label: "500 g", amount: null, demoAmount: 1000, hasImages: true, images: [["photo-500g-front", "front"], ["photo-500g-angle", "three-quarter view"]] },
      { id: "750g", label: "750 g", amount: null, demoAmount: 1400, hasImages: true, images: [["photo-750g", "front"]] },
    ],
    defaultSize: "500g",
  },
  store: {
    checkout: { mode: "demo", note: "Checkout is not connected to a payment provider or store backend yet." },   // "demo" | "woocommerce" (not configured)
    shipping: "TBC", delivery: "TBC", returns: "TBC",
    contactEmail: null, phone: null, address: null,   // TBC — never invent these
  },
  // Product facts that still need business confirmation (shown as 'To be confirmed' on the product page).
  tbc: ["Ingredients and ingredient declaration", "Origin / sourcing statement", "Nutrition information", "Shelf life and storage guidance", "Delivery areas, charges and times", "Returns policy", "Price and any promotions", "Contact details and registered business address"],
};
export const sizeOf = (id) => CONFIG.product.sizes.find((x) => x.id === id) || CONFIG.product.sizes.find((x) => x.id === CONFIG.product.defaultSize);
// Sizes with hasImages:false show a neutral placeholder instead of another size's jar (the label weight must match). Set true when verified renders exist.
export const hasImages = (size) => sizeOf(size).hasImages === true;
export const unitPrice = (size) => { const z = sizeOf(size); return z.amount ?? z.demoAmount; };
export const money = (n, size) => `${CONFIG.product.price.symbol}${(n ?? unitPrice(size)).toLocaleString("en-US")}`;
export const isDemoPrice = (size) => sizeOf(size).amount == null;
