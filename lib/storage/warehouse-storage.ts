/**
 * التخزين المحلي لتطبيق إدارة المخازن.
 * الوارد والمرتجع يزيدان المخزون، والمنصرف ينقصه.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Category,
  CompanySettings,
  DateRange,
  Item,
  Movement,
  UserSettings,
  WarehouseSettings,
} from '@/lib/types/warehouse';

const STORAGE_KEYS = {
  ITEMS: 'warehouse_items_v2',
  CATEGORIES: 'warehouse_categories_v2',
  MOVEMENTS: 'warehouse_movements_v2',

  SETTINGS: 'warehouse_settings_v1',
} as const;

const DEFAULT_COMPANY_SETTINGS: CompanySettings = {
  name: '',
  logoUri: null,
  phone: '',
  email: '',
  address: '',
};

const DEFAULT_USER_SETTINGS: UserSettings = {
  displayName: '',
  signatureData: null,
};

export async function getWarehouseSettings(): Promise<WarehouseSettings> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
  if (!raw) return { company: { ...DEFAULT_COMPANY_SETTINGS }, users: {} };

  try {
    const parsed = JSON.parse(raw) as Partial<WarehouseSettings>;
    return {
      company: { ...DEFAULT_COMPANY_SETTINGS, ...(parsed.company ?? {}) },
      users: parsed.users && typeof parsed.users === 'object' && !Array.isArray(parsed.users)
        ? parsed.users
        : {},
    };
  } catch {
    return { company: { ...DEFAULT_COMPANY_SETTINGS }, users: {} };
  }
}

export async function saveCompanySettings(
  updates: Partial<CompanySettings>,
): Promise<CompanySettings> {
  const settings = await getWarehouseSettings();
  const company = { ...settings.company, ...updates };
  await AsyncStorage.setItem(
    STORAGE_KEYS.SETTINGS,
    JSON.stringify({ ...settings, company }),
  );
  return company;
}

export async function getUserSettings(userId: string): Promise<UserSettings> {
  if (!userId.trim()) throw new Error('معرّف المستخدم مطلوب');
  const settings = await getWarehouseSettings();
  return { ...DEFAULT_USER_SETTINGS, ...(settings.users[userId] ?? {}) };
}

export async function saveUserSettings(
  userId: string,
  updates: Partial<UserSettings>,
): Promise<UserSettings> {
  if (!userId.trim()) throw new Error('معرّف المستخدم مطلوب');
  const settings = await getWarehouseSettings();
  const user = {
    ...DEFAULT_USER_SETTINGS,
    ...(settings.users[userId] ?? {}),
    ...updates,
  };
  await AsyncStorage.setItem(
    STORAGE_KEYS.SETTINGS,
    JSON.stringify({
      ...settings,
      users: { ...settings.users, [userId]: user },
    }),
  );
  return user;
}

const createId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

function parseList<T>(value: string | null): T[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function isWithinRange(value: Date | string, dateRange?: DateRange): boolean {
  if (!dateRange) return true;
  const date = new Date(value).getTime();
  return date >= dateRange.startDate.getTime() && date <= dateRange.endDate.getTime();
}

export async function getCategories(): Promise<Category[]> {
  return parseList<Category>(await AsyncStorage.getItem(STORAGE_KEYS.CATEGORIES));
}

export async function addCategory(
  category: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<Category> {
  const categories = await getCategories();
  const now = new Date();
  const newCategory: Category = { ...category, id: createId(), createdAt: now, updatedAt: now };
  await AsyncStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify([...categories, newCategory]));
  return newCategory;
}

export async function deleteCategory(id: string): Promise<boolean> {
  const [categories, items] = await Promise.all([getCategories(), getItems()]);
  if (!categories.some(category => category.id === id)) return false;
  if (items.some(item => item.categoryId === id)) {
    throw new Error('لا يمكن حذف الفئة لوجود أصناف مرتبطة بها');
  }
  await AsyncStorage.setItem(
    STORAGE_KEYS.CATEGORIES,
    JSON.stringify(categories.filter(category => category.id !== id)),
  );
  return true;
}

export async function getItems(): Promise<Item[]> {
  return parseList<Item>(await AsyncStorage.getItem(STORAGE_KEYS.ITEMS));
}

export async function addItem(item: Omit<Item, 'id' | 'createdAt' | 'updatedAt'>): Promise<Item> {
  if (!item.name.trim()) throw new Error('اسم الصنف مطلوب');
  if (!Number.isFinite(item.currentQuantity) || item.currentQuantity < 0) {
    throw new Error('الكمية الأولية غير صحيحة');
  }

  const items = await getItems();
  const now = new Date();
  const newItem: Item = { ...item, id: createId(), createdAt: now, updatedAt: now };
  await AsyncStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify([...items, newItem]));
  return newItem;
}

export async function updateItem(id: string, updates: Partial<Item>): Promise<Item | null> {
  const items = await getItems();
  const index = items.findIndex(item => item.id === id);
  if (index < 0) return null;

  const nextItem = { ...items[index], ...updates, updatedAt: new Date() };
  if (nextItem.currentQuantity < 0 || !Number.isFinite(nextItem.currentQuantity)) {
    throw new Error('الكمية غير صحيحة');
  }
  items[index] = nextItem;
  await AsyncStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
  return nextItem;
}

export async function deleteItem(id: string): Promise<boolean> {
  const [items, movements] = await Promise.all([getItems(), getMovements()]);
  if (!items.some(item => item.id === id)) return false;
  if (movements.some(movement => movement.itemId === id)) {
    throw new Error('لا يمكن حذف الصنف لوجود حركات مسجلة عليه');
  }
  await AsyncStorage.setItem(
    STORAGE_KEYS.ITEMS,
    JSON.stringify(items.filter(item => item.id !== id)),
  );
  return true;
}

export async function getMovements(): Promise<Movement[]> {
  return parseList<Movement>(await AsyncStorage.getItem(STORAGE_KEYS.MOVEMENTS));
}

function quantityDelta(type: Movement['type'], quantity: number): number {
  return type === 'outgoing' ? -quantity : quantity;
}

export type NewMovement = Omit<Movement, 'id' | 'createdAt' | 'updatedAt'>;

export async function addMovements(entries: NewMovement[]): Promise<Movement[]> {
  if (entries.length === 0) throw new Error('أضف صنفاً واحداً على الأقل');
  const seenItemIds = new Set<string>();
  for (const entry of entries) {
    if (!Number.isInteger(entry.quantity) || entry.quantity <= 0) throw new Error('كمية كل صنف يجب أن تكون عدداً صحيحاً أكبر من صفر');
    if (seenItemIds.has(entry.itemId)) throw new Error('لا يمكن إضافة الصنف نفسه مرتين في العملية الواحدة');
    seenItemIds.add(entry.itemId);
  }
  const [items, movements] = await Promise.all([getItems(), getMovements()]);
  const itemById = new Map(items.map((item, index) => [item.id, { item, index }]));
  const updates = new Map<string, Item>();
  for (const entry of entries) {
    const found = itemById.get(entry.itemId);
    if (!found) throw new Error('أحد الأصناف المختارة لم يعد موجوداً');
    const current = updates.get(entry.itemId) ?? found.item;
    const nextQuantity = current.currentQuantity + quantityDelta(entry.type, entry.quantity);
    if (nextQuantity < 0) throw new Error('الكمية المطلوبة أكبر من المخزون للصنف: ' + found.item.name + ' (المتاح: ' + current.currentQuantity + ')');
    updates.set(entry.itemId, { ...current, currentQuantity: nextQuantity });
  }
  const now = new Date();
  const transactionId = createId();
  const created = entries.map(entry => ({ ...entry, transactionId, id: createId(), createdAt: now, updatedAt: now }));
  const nextItems = items.map(item => {
    const updated = updates.get(item.id);
    return updated ? { ...updated, updatedAt: now } : item;
  });
  const previousMovements = await AsyncStorage.getItem(STORAGE_KEYS.MOVEMENTS);
  const previousItems = await AsyncStorage.getItem(STORAGE_KEYS.ITEMS);
  await AsyncStorage.setItem(STORAGE_KEYS.MOVEMENTS, JSON.stringify([...movements, ...created]));
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(nextItems));
  } catch (error) {
    if (previousMovements === null) await AsyncStorage.removeItem(STORAGE_KEYS.MOVEMENTS);
    else await AsyncStorage.setItem(STORAGE_KEYS.MOVEMENTS, previousMovements);
    if (previousItems === null) await AsyncStorage.removeItem(STORAGE_KEYS.ITEMS);
    else await AsyncStorage.setItem(STORAGE_KEYS.ITEMS, previousItems);
    throw error;
  }
  return created;
}

export async function addMovement(movement: NewMovement): Promise<Movement> {
  const [created] = await addMovements([movement]);
  return created;
}
export async function deleteMovement(id: string): Promise<boolean> {
  const movements = await getMovements();
  const movement = movements.find(entry => entry.id === id);
  if (!movement) return false;

  const items = await getItems();
  const itemIndex = items.findIndex(item => item.id === movement.itemId);
  if (itemIndex >= 0) {
    const item = items[itemIndex];
    const nextQuantity = item.currentQuantity - quantityDelta(movement.type, movement.quantity);
    if (nextQuantity < 0) throw new Error('لا يمكن عكس الحركة لأن الكمية الناتجة سالبة');
    items[itemIndex] = { ...item, currentQuantity: nextQuantity, updatedAt: new Date() };
    await AsyncStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
  }

  await AsyncStorage.setItem(
    STORAGE_KEYS.MOVEMENTS,
    JSON.stringify(movements.filter(entry => entry.id !== id)),
  );
  return true;
}

export async function getMovementsByType(type: Movement['type']): Promise<Movement[]> {
  return (await getMovements()).filter(movement => movement.type === type);
}

export async function getMovementsByDateRange(dateRange: DateRange): Promise<Movement[]> {
  return (await getMovements()).filter(movement => isWithinRange(movement.date, dateRange));
}

function filterMovements(movements: Movement[], dateRange?: DateRange): Movement[] {
  return movements.filter(movement => isWithinRange(movement.date, dateRange));
}

function movementRows(movements: Movement[], items: Item[]) {
  return movements.map(movement => ({
    date: movement.date,
    itemName: items.find(item => item.id === movement.itemId)?.name || 'عنصر محذوف',
    quantity: movement.quantity,
    notes: movement.notes,
    type: movement.type,
    performedBy: movement.performedBy,
    signatureSnapshot: movement.signatureSnapshot,
  }));
}

export async function getInventorySummary() {
  const [items, categories] = await Promise.all([getItems(), getCategories()]);
  return {
    totalItems: items.length,
    items: items.map(item => ({
      id: item.id,
      name: item.name,
      category: categories.find(category => category.id === item.categoryId)?.name || 'غير محدد',
      currentQuantity: item.currentQuantity,
    })),
  };
}

export async function getIncomingSummary(dateRange?: DateRange) {
  const [movements, items] = await Promise.all([getMovementsByType('incoming'), getItems()]);
  const filtered = filterMovements(movements, dateRange);
  return {
    totalQuantity: filtered.reduce((sum, movement) => sum + movement.quantity, 0),
    movements: movementRows(filtered, items),
  };
}

export async function getOutgoingSummary(dateRange?: DateRange) {
  const [movements, items] = await Promise.all([getMovementsByType('outgoing'), getItems()]);
  const filtered = filterMovements(movements, dateRange);
  return {
    totalQuantity: filtered.reduce((sum, movement) => sum + movement.quantity, 0),
    movements: movementRows(filtered, items),
  };
}

export async function getReturnedSummary(dateRange?: DateRange) {
  const [movements, items] = await Promise.all([getMovementsByType('returned'), getItems()]);
  const filtered = filterMovements(movements, dateRange);
  return {
    totalQuantity: filtered.reduce((sum, movement) => sum + movement.quantity, 0),
    movements: movementRows(filtered, items),
  };
}

export async function getMovementHistorySummary(dateRange?: DateRange) {
  const movements = filterMovements(await getMovements(), dateRange);
  return {
    incomingTotal: movements
      .filter(movement => movement.type === 'incoming')
      .reduce((sum, movement) => sum + movement.quantity, 0),
    outgoingTotal: movements
      .filter(movement => movement.type === 'outgoing')
      .reduce((sum, movement) => sum + movement.quantity, 0),
    returnedTotal: movements
      .filter(movement => movement.type === 'returned')
      .reduce((sum, movement) => sum + movement.quantity, 0),
    movements,
  };
}
