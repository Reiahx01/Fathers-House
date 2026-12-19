/** Section ids a stage page can list in page.layout. Add a new id here AND a component in sections/registry.tsx. */
export const SECTION_IDS = ['care', 'sense', 'practices', 'fruit', 'notice', 'cards', 'ready', 'journal', 'doors', 'discern', 'armor', 'shield', 'rank', 'heavens', 'storehouses', 'courts', 'reread', 'fragrance', 'watches', 'sky', 'months', 'home', 'layers', 'umbrella', 'feed', 'blueprint', 'lifted', 'ways', 'growth', 'pair', 'aim', 'startline', 'doorpost', 'formed', 'kairos', 'volume'] as const;
export type SectionId = (typeof SECTION_IDS)[number];
