/**
 * Links into the online store (estore.pomerelle.com), where tickets, passes,
 * lessons, and rentals are bought. Accounts and purchases stay there.
 */
export const STORE = "https://estore.pomerelle.com";

export const storeLinks = {
  home: STORE,
  account: `${STORE}/account`,
  register: `${STORE}/register`,
  tickets: `${STORE}/products/tickets`,
  rentals: `${STORE}/products/rentals`,
  privateLessons: `${STORE}/products/private-lessons`,
  groupLessons: `${STORE}/products/group-lessons`,
  ladiesDay: `${STORE}/products/ladies-day`,
  ticketPacks: `${STORE}/products/multiday-packs-punch-passes`,
  redeemPack: `${STORE}/products/punch-pass-redemption`,
  vouchers: `${STORE}/account/vouchers`,
} as const;
