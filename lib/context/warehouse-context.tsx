/**
 * حالة التطبيق الموحدة لنظام إدارة المخازن.
 */

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Category, DateRange, Item, Movement } from '@/lib/types/warehouse';
import * as WarehouseStorage from '@/lib/storage/warehouse-storage';
import { buildWarehouseIndex } from '@/lib/storage/warehouse-index';
import { WarehouseIndex } from '@/lib/storage/warehouse-index';

interface WarehouseContextType {
  items: Item[];
  categories: Category[];
  movements: Movement[];
  index: WarehouseIndex;
  isLoading: boolean;
  refreshData: () => Promise<void>;
  addCategory: (category: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Category>;
  deleteCategory: (id: string) => Promise<boolean>;
  addItem: (item: Omit<Item, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Item>;
  updateItem: (id: string, updates: Partial<Item>) => Promise<Item | null>;
  deleteItem: (id: string) => Promise<boolean>;
  addMovement: (movement: Omit<Movement, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Movement>;
  addMovements: (movements: Array<Omit<Movement, 'id' | 'createdAt' | 'updatedAt'>>) => Promise<Movement[]>;
  deleteMovement: (id: string) => Promise<boolean>;
  getMovementsByType: (type: Movement['type']) => Promise<Movement[]>;
  getMovementsByDateRange: (dateRange: DateRange) => Promise<Movement[]>;
  getInventorySummary: () => Promise<Awaited<ReturnType<typeof WarehouseStorage.getInventorySummary>>>;
  getIncomingSummary: (dateRange?: DateRange) => Promise<Awaited<ReturnType<typeof WarehouseStorage.getIncomingSummary>>>;
  getOutgoingSummary: (dateRange?: DateRange) => Promise<Awaited<ReturnType<typeof WarehouseStorage.getOutgoingSummary>>>;
  getReturnedSummary: (dateRange?: DateRange) => Promise<Awaited<ReturnType<typeof WarehouseStorage.getReturnedSummary>>>;
  getMovementHistorySummary: (dateRange?: DateRange) => Promise<Awaited<ReturnType<typeof WarehouseStorage.getMovementHistorySummary>>>;
}

const WarehouseContext = createContext<WarehouseContextType | undefined>(undefined);

export function WarehouseProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const index = useMemo(
    () => buildWarehouseIndex(items, categories, movements),
    [items, categories, movements],
  );

  const refreshData = async () => {
    setIsLoading(true);
    try {
      const [itemsData, categoriesData, movementsData] = await Promise.all([
        WarehouseStorage.getItems(),
        WarehouseStorage.getCategories(),
        WarehouseStorage.getMovements(),
      ]);
      setItems(itemsData);
      setCategories(categoriesData);
      setMovements(movementsData);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void refreshData();
  }, []);

  const addCategory = async (category: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>) => {
    const created = await WarehouseStorage.addCategory(category);
    setCategories(current => [...current, created]);
    return created;
  };

  const deleteCategory = async (id: string) => {
    const result = await WarehouseStorage.deleteCategory(id);
    if (result) setCategories(current => current.filter(category => category.id !== id));
    return result;
  };

  const addItem = async (item: Omit<Item, 'id' | 'createdAt' | 'updatedAt'>) => {
    const created = await WarehouseStorage.addItem(item);
    setItems(current => [...current, created]);
    return created;
  };

  const updateItem = async (id: string, updates: Partial<Item>) => {
    const updated = await WarehouseStorage.updateItem(id, updates);
    if (updated) setItems(current => current.map(item => item.id === id ? updated : item));
    return updated;
  };

  const deleteItem = async (id: string) => {
    const result = await WarehouseStorage.deleteItem(id);
    if (result) setItems(current => current.filter(item => item.id !== id));
    return result;
  };

  const addMovement = async (movement: Omit<Movement, 'id' | 'createdAt' | 'updatedAt'>) => {
    const created = await WarehouseStorage.addMovement(movement);
    await refreshData();
    return created;
  };

  const addMovements = async (movements: Array<Omit<Movement, 'id' | 'createdAt' | 'updatedAt'>>) => {
    const created = await WarehouseStorage.addMovements(movements);
    await refreshData();
    return created;
  };

  const deleteMovement = async (id: string) => {
    const result = await WarehouseStorage.deleteMovement(id);
    await refreshData();
    return result;
  };

  const value: WarehouseContextType = {
    items,
    categories,
    movements,
    index,
    isLoading,
    refreshData,
    addCategory,
    deleteCategory,
    addItem,
    updateItem,
    deleteItem,
    addMovement,
    addMovements,
    deleteMovement,
    getMovementsByType: WarehouseStorage.getMovementsByType,
    getMovementsByDateRange: WarehouseStorage.getMovementsByDateRange,
    getInventorySummary: WarehouseStorage.getInventorySummary,
    getIncomingSummary: WarehouseStorage.getIncomingSummary,
    getOutgoingSummary: WarehouseStorage.getOutgoingSummary,
    getReturnedSummary: WarehouseStorage.getReturnedSummary,
    getMovementHistorySummary: WarehouseStorage.getMovementHistorySummary,
  };

  return <WarehouseContext.Provider value={value}>{children}</WarehouseContext.Provider>;
}

export function useWarehouse(): WarehouseContextType {
  const context = useContext(WarehouseContext);
  if (!context) throw new Error('useWarehouse must be used within WarehouseProvider');
  return context;
}
