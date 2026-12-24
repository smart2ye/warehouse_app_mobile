import { beforeEach, describe, expect, it, vi } from 'vitest';

const memoryStore = vi.hoisted(() => new Map<string, string>());

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: vi.fn(async (key: string) => memoryStore.get(key) ?? null),
    setItem: vi.fn(async (key: string, value: string) => {
      memoryStore.set(key, value);
    }),
  },
}));

import {
  addCategory,
  addItem,
  addMovement,
  deleteMovement,
  deleteCategory,
  deleteItem,
  getIncomingSummary,
  getInventorySummary,
  getItems,
  getMovementHistorySummary,
} from './warehouse-storage';

describe('warehouse storage', () => {
  beforeEach(() => memoryStore.clear());

  it('adds an item and returns an inventory summary without prices', async () => {
    const category = await addCategory({ name: 'مواد غذائية', description: '' });
    const item = await addItem({ name: 'أرز', description: '', categoryId: category.id, currentQuantity: 10 });
    const summary = await getInventorySummary();

    expect(item.currentQuantity).toBe(10);
    expect(summary.totalItems).toBe(1);
    expect(summary.items[0]).toMatchObject({ name: 'أرز', category: 'مواد غذائية', currentQuantity: 10 });
    expect(summary.items[0]).not.toHaveProperty('price');
  });

  it('applies incoming, outgoing and returned quantities correctly', async () => {
    const category = await addCategory({ name: 'أدوات', description: '' });
    const item = await addItem({ name: 'صندوق', description: '', categoryId: category.id, currentQuantity: 5 });
    const base = { itemId: item.id, notes: '', date: new Date('2026-08-01T10:00:00') };

    await addMovement({ ...base, type: 'incoming', quantity: 7 });
    await addMovement({ ...base, type: 'outgoing', quantity: 4 });
    await addMovement({ ...base, type: 'returned', quantity: 2 });

    expect((await getItems())[0].currentQuantity).toBe(10);
    const history = await getMovementHistorySummary();
    expect(history.incomingTotal).toBe(7);
    expect(history.outgoingTotal).toBe(4);
    expect(history.returnedTotal).toBe(2);
  });

  it('rejects an outgoing movement larger than available stock', async () => {
    const category = await addCategory({ name: 'مخزون', description: '' });
    const item = await addItem({ name: 'قطعة', description: '', categoryId: category.id, currentQuantity: 2 });

    await expect(addMovement({
      type: 'outgoing',
      itemId: item.id,
      quantity: 3,
      notes: '',
      date: new Date(),
    })).rejects.toThrow('أكبر من المخزون');
  });

  it('reverses the stock quantity when a movement is deleted', async () => {
    const category = await addCategory({ name: 'مرتجعات', description: '' });
    const item = await addItem({ name: 'منتج', description: '', categoryId: category.id, currentQuantity: 3 });
    const movement = await addMovement({
      type: 'incoming',
      itemId: item.id,
      quantity: 6,
      notes: '',
      date: new Date(),
    });

    expect((await getItems())[0].currentQuantity).toBe(9);
    await deleteMovement(movement.id);
    expect((await getItems())[0].currentQuantity).toBe(3);
  });


  it('prevents deleting a category that still has items', async () => {
    const category = await addCategory({ name: 'مرتبطة', description: '' });
    await addItem({ name: 'صنف مرتبط', description: '', categoryId: category.id, currentQuantity: 1 });

    await expect(deleteCategory(category.id)).rejects.toThrow('أصناف مرتبطة');
  });

  it('prevents deleting an item that has movement history', async () => {
    const category = await addCategory({ name: 'حركات', description: '' });
    const item = await addItem({ name: 'صنف بحركات', description: '', categoryId: category.id, currentQuantity: 2 });
    await addMovement({ type: 'incoming', itemId: item.id, quantity: 1, notes: '', date: new Date() });

    await expect(deleteItem(item.id)).rejects.toThrow('حركات مسجلة');
  });

  it('rejects fractional movement quantities', async () => {
    const category = await addCategory({ name: 'كمية', description: '' });
    const item = await addItem({ name: 'صنف', description: '', categoryId: category.id, currentQuantity: 2 });

    await expect(addMovement({
      type: 'incoming',
      itemId: item.id,
      quantity: 1.5,
      notes: '',
      date: new Date(),
    })).rejects.toThrow('أكبر من صفر');
  });

  it('filters incoming report by the requested date range', async () => {
    const category = await addCategory({ name: 'تاريخ', description: '' });
    const item = await addItem({ name: 'صنف', description: '', categoryId: category.id, currentQuantity: 0 });
    await addMovement({ type: 'incoming', itemId: item.id, quantity: 4, notes: '', date: new Date('2026-08-02T09:00:00') });
    await addMovement({ type: 'incoming', itemId: item.id, quantity: 9, notes: '', date: new Date('2026-08-20T09:00:00') });

    const summary = await getIncomingSummary({
      startDate: new Date('2026-08-01T00:00:00'),
      endDate: new Date('2026-08-10T23:59:59'),
    });

    expect(summary.totalQuantity).toBe(4);
    expect(summary.movements).toHaveLength(1);
  });
});
