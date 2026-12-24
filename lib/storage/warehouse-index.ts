import { Category, Item, Movement } from '@/lib/types/warehouse';

export interface WarehouseIndex {
  itemsById: Map<string, Item>;
  categoriesById: Map<string, Category>;
  movementsByItemId: Map<string, Movement[]>;
  movementsByType: Map<Movement['type'], Movement[]>;
  itemsByCategoryId: Map<string, Item[]>;
}

export function buildWarehouseIndex(
  items: Item[],
  categories: Category[],
  movements: Movement[],
): WarehouseIndex {
  const itemsById = new Map(items.map(item => [item.id, item]));
  const categoriesById = new Map(categories.map(category => [category.id, category]));
  const movementsByItemId = new Map<string, Movement[]>();
  const movementsByType = new Map<Movement['type'], Movement[]>([
    ['incoming', []],
    ['outgoing', []],
    ['returned', []],
  ]);
  const itemsByCategoryId = new Map<string, Item[]>();

  for (const item of items) {
    const categoryItems = itemsByCategoryId.get(item.categoryId) ?? [];
    categoryItems.push(item);
    itemsByCategoryId.set(item.categoryId, categoryItems);
  }

  for (const movement of movements) {
    const itemMovements = movementsByItemId.get(movement.itemId) ?? [];
    itemMovements.push(movement);
    movementsByItemId.set(movement.itemId, itemMovements);

    movementsByType.get(movement.type)?.push(movement);
  }

  return {
    itemsById,
    categoriesById,
    movementsByItemId,
    movementsByType,
    itemsByCategoryId,
  };
}
