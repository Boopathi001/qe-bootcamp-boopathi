import catalogue from '../testdata/catalogue.json';

export type Category = 'Phones' | 'Laptops' | 'Monitors';

export interface Product {
  id: number;
  name: string;
  category: Category;
  price: number;
}

/** The launch catalogue (PRD section 8): 15 products. */
export const PRODUCTS: Product[] = catalogue.products as Product[];

/** The catalogue entry for a product name (exact, case-sensitive). */
export function product(name: string): Product {
  const found = PRODUCTS.find((p) => p.name === name.trim());
  if (!found) {
    throw new Error(`Unknown product "${name}". Known: ${PRODUCTS.map((p) => p.name).join(', ')}`);
  }
  return found;
}

/** Product names in one category, in catalogue order. */
export function productsIn(category: Category): string[] {
  return PRODUCTS.filter((p) => p.category === category).map((p) => p.name);
}

/** Splits "A, B, B" into ["A", "B", "B"]. Product names contain no commas. */
export function productList(text: string): string[] {
  return text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}
