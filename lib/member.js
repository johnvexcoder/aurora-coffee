/*
 * The member home page data. Fixed sample data for the showcase; in a real product this is
 * where the loyalty, payments and order-history services would be called.
 */

const REWARDS = [
  { cost: 60, name: "Extra shot, syrup or oat milk" },
  { cost: 150, name: "Brewed coffee or a fresh pastry" },
  { cost: 250, name: "Any handcrafted drink" },
  { cost: 400, name: "A bag of single-origin beans" },
];

const daysAgo = (n, today) => {
  const d = new Date(today);
  d.setUTCDate(d.getUTCDate() - n);
  return d;
};

export function dashboardFor(session, today = new Date()) {
  const lumens = 182;
  const nextReward = REWARDS.find((r) => r.cost > lumens) ?? REWARDS[REWARDS.length - 1];
  const top = REWARDS[REWARDS.length - 1].cost;

  return {
    displayName: session.displayName,
    email: session.email,
    initial: (session.displayName || "?").charAt(0).toUpperCase(),
    tier: "Golden Hour",
    lumens,
    rewards: REWARDS,
    nextReward,
    lumensToNext: Math.max(0, nextReward.cost - lumens),
    nextProgress: Math.min(1, lumens / nextReward.cost),
    trackProgress: Math.min(1, lumens / top),
    cardBalance: 24.5,
    cardLastFour: "4821",
    homeStore: "Pinecrest & 4th",
    homeStoreHours: "Open until 9 PM",
    offers: [
      { tag: "2× Lumens", title: "Double Lumens on cold brew", detail: "Every cold brew earns twice, all weekend.", expires: "Ends Sunday" },
      { tag: "Members only", title: "Free pastry with any latte", detail: "Before 10 AM, at any Aurora café.", expires: "Ends in 5 days" },
    ],
    favorites: [
      { name: "Honey Lavender Latte", notes: "Oat milk · 12 oz", price: 5.75, tone: "lavender" },
      { name: "Salted Caramel Cortado", notes: "Whole milk · double shot", price: 4.95, tone: "caramel" },
      { name: "Ceremonial Matcha", notes: "Almond milk · iced", price: 5.45, tone: "matcha" },
      { name: "Ember Cold Brew", notes: "Black · 16 oz", price: 4.65, tone: "espresso" },
    ],
    recentOrders: [
      { date: daysAgo(1, today), items: "Honey Lavender Latte, Almond Croissant", store: "Pinecrest & 4th", total: 9.8, lumens: 20 },
      { date: daysAgo(3, today), items: "Ember Cold Brew", store: "Harbor Station", total: 4.65, lumens: 18 },
      { date: daysAgo(6, today), items: "Salted Caramel Cortado", store: "Pinecrest & 4th", total: 4.95, lumens: 10 },
      { date: daysAgo(9, today), items: "Ceremonial Matcha, Banana Bread", store: "Old Mill Roastery", total: 9.2, lumens: 18 },
    ],
  };
}
