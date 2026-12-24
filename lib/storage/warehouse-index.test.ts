import { describe, expect, it } from 'vitest';
import { Category, Item, Movement } from '@/lib/types/warehouse';
import { buildWarehouseIndex } from './warehouse-index';

const now = new Date('2026-12-24T10:00:00');

const category1: Category = {
  id: 'cat-1',
  name: 'مواد غذائية',
  description: '',
  createdAt: now,
  updatedAt: now,
};

const category2: Category = {
  id: 'cat-2',
  name: 'أدوات',
  description: '',
  createdAt: now,
  updatedAt: now,
};

const item1: Item = {
  id: 'item-1',
  name: 'أرز',
  categoryId: 'cat-1',
  currentQuantity: 20,
  createdAt: now,
  updatedAt: now,
};

const item2: Item = {
  id: 'item-2',
  name: 'صندوق',
  categoryId: 'cat-2',
  currentQuantity: 10,
  createdAt: now,
  updatedAt: now,
};

const movements: Movement[] = [
  {
    id: 'move-1',
    type: 'incoming',
    itemId: 'item-1',
    quantity: 5,
    date: now,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'move-2',
    type: 'outgoing',
    itemId: 'item-1',
    quantity: 2,
    date: now,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'move-3',
    type: 'returned',
    itemId: 'item-2',
    quantity: 3,
    date: now,
    createdAt: now,
    updatedAt: now,
  },
];

describe('warehouse index', () => {
  const index = buildWarehouseIndex(
    [item1, item2],
    [category1, category2],
    movements,
  );

  it('indexes items and categories by ID', () => {
    expect(index.itemsById.get('item-1')).toBe(item1);
    expect(index.categoriesById.get('cat-2')).toBe(category2);
    expect(index.itemsById.get('missing')).toBeUndefined();
  });

  it('groups items by category', () => {
    expect(index.itemsByCategoryId.get('cat-1')).toEqual([item1]);
    expect(index.itemsByCategoryId.get('cat-2')).toEqual([item2]);
    expect(index.itemsByCategoryId.get('missing')).toBeUndefined();
  });

  it('groups movements by item', () => {
    expect(index.movementsByItemId.get('item-1')).toEqual([
      movements[0],
      movements[1],
    ]);
    expect(index.movementsByItemId.get('item-2')).toEqual([
      movements[2],
    ]);
  });

  it('groups movements by type without mixing them', () => {
    expect(index.movementsByType.get('incoming')).toEqual([movements[0]]);
    expect(index.movementsByType.get('outgoing')).toEqual([movements[1]]);
    expect(index.movementsByType.get('returned')).toEqual([movements[2]]);
  });

  it('returns empty arrays for movement types with no records', () => {
    const emptyIndex = buildWarehouseIndex([item1], [category1], []);

    expect(emptyIndex.movementsByType.get('incoming')).toEqual([]);
    expect(emptyIndex.movementsByItemId.get('item-1')).toBeUndefined();
  });
});
