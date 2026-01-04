/**
 * Context لإدارة حالة البيانات في التطبيق
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  Item,
  Customer,
  Supplier,
  Transaction,
} from '@/lib/types/warehouse';
import * as WarehouseStorage from '@/lib/storage/warehouse-storage';

interface WarehouseContextType {
  // العناصر
  items: Item[];
  loadingItems: boolean;
  addItem: (item: Omit<Item, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Item>;
  updateItem: (id: string, updates: Partial<Item>) => Promise<Item | null>;
  deleteItem: (id: string) => Promise<boolean>;
  
  // العملاء
  customers: Customer[];
  loadingCustomers: boolean;
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Customer>;
  updateCustomer: (id: string, updates: Partial<Customer>) => Promise<Customer | null>;
  deleteCustomer: (id: string) => Promise<boolean>;
  
  // الموردين
  suppliers: Supplier[];
  loadingSuppliers: boolean;
  addSupplier: (supplier: Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Supplier>;
  updateSupplier: (id: string, updates: Partial<Supplier>) => Promise<Supplier | null>;
  deleteSupplier: (id: string) => Promise<boolean>;
  
  // المعاملات
  transactions: Transaction[];
  loadingTransactions: boolean;
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Transaction>;
  deleteTransaction: (id: string) => Promise<boolean>;
  
  // الإحصائيات
  inventorySummary: any;
  salesSummary: any;
  purchaseSummary: any;
  refreshData: () => Promise<void>;
}

const WarehouseContext = createContext<WarehouseContextType | undefined>(undefined);

export function WarehouseProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  
  const [loadingItems, setLoadingItems] = useState(false);
  const [loadingCustomers, setLoadingCustomers] = useState(false);
  const [loadingSuppliers, setLoadingSuppliers] = useState(false);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  
  const [inventorySummary, setInventorySummary] = useState<any>(null);
  const [salesSummary, setSalesSummary] = useState<any>(null);
  const [purchaseSummary, setPurchaseSummary] = useState<any>(null);

  // تحميل البيانات عند بدء التطبيق
  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = async () => {
    try {
      setLoadingItems(true);
      setLoadingCustomers(true);
      setLoadingSuppliers(true);
      setLoadingTransactions(true);
      
      const [itemsData, customersData, suppliersData, transactionsData, inventory, sales, purchase] = await Promise.all([
        WarehouseStorage.getItems(),
        WarehouseStorage.getCustomers(),
        WarehouseStorage.getSuppliers(),
        WarehouseStorage.getTransactions(),
        WarehouseStorage.getInventorySummary(),
        WarehouseStorage.getSalesSummary(),
        WarehouseStorage.getPurchaseSummary(),
      ]);
      
      setItems(itemsData);
      setCustomers(customersData);
      setSuppliers(suppliersData);
      setTransactions(transactionsData);
      setInventorySummary(inventory);
      setSalesSummary(sales);
      setPurchaseSummary(purchase);
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setLoadingItems(false);
      setLoadingCustomers(false);
      setLoadingSuppliers(false);
      setLoadingTransactions(false);
    }
  };

  const handleAddItem = async (item: Omit<Item, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newItem = await WarehouseStorage.addItem(item);
    setItems([...items, newItem]);
    await refreshData();
    return newItem;
  };

  const handleUpdateItem = async (id: string, updates: Partial<Item>) => {
    const updated = await WarehouseStorage.updateItem(id, updates);
    if (updated) {
      setItems(items.map(item => item.id === id ? updated : item));
      await refreshData();
    }
    return updated;
  };

  const handleDeleteItem = async (id: string) => {
    const success = await WarehouseStorage.deleteItem(id);
    if (success) {
      setItems(items.filter(item => item.id !== id));
      await refreshData();
    }
    return success;
  };

  const handleAddCustomer = async (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newCustomer = await WarehouseStorage.addCustomer(customer);
    setCustomers([...customers, newCustomer]);
    return newCustomer;
  };

  const handleUpdateCustomer = async (id: string, updates: Partial<Customer>) => {
    const updated = await WarehouseStorage.updateCustomer(id, updates);
    if (updated) {
      setCustomers(customers.map(c => c.id === id ? updated : c));
    }
    return updated;
  };

  const handleDeleteCustomer = async (id: string) => {
    const success = await WarehouseStorage.deleteCustomer(id);
    if (success) {
      setCustomers(customers.filter(c => c.id !== id));
    }
    return success;
  };

  const handleAddSupplier = async (supplier: Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newSupplier = await WarehouseStorage.addSupplier(supplier);
    setSuppliers([...suppliers, newSupplier]);
    return newSupplier;
  };

  const handleUpdateSupplier = async (id: string, updates: Partial<Supplier>) => {
    const updated = await WarehouseStorage.updateSupplier(id, updates);
    if (updated) {
      setSuppliers(suppliers.map(s => s.id === id ? updated : s));
    }
    return updated;
  };

  const handleDeleteSupplier = async (id: string) => {
    const success = await WarehouseStorage.deleteSupplier(id);
    if (success) {
      setSuppliers(suppliers.filter(s => s.id !== id));
    }
    return success;
  };

  const handleAddTransaction = async (transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTransaction = await WarehouseStorage.addTransaction(transaction);
    setTransactions([...transactions, newTransaction]);
    await refreshData();
    return newTransaction;
  };

  const handleDeleteTransaction = async (id: string) => {
    const success = await WarehouseStorage.deleteTransaction(id);
    if (success) {
      setTransactions(transactions.filter(t => t.id !== id));
      await refreshData();
    }
    return success;
  };

  const value: WarehouseContextType = {
    items,
    loadingItems,
    addItem: handleAddItem,
    updateItem: handleUpdateItem,
    deleteItem: handleDeleteItem,
    
    customers,
    loadingCustomers,
    addCustomer: handleAddCustomer,
    updateCustomer: handleUpdateCustomer,
    deleteCustomer: handleDeleteCustomer,
    
    suppliers,
    loadingSuppliers,
    addSupplier: handleAddSupplier,
    updateSupplier: handleUpdateSupplier,
    deleteSupplier: handleDeleteSupplier,
    
    transactions,
    loadingTransactions,
    addTransaction: handleAddTransaction,
    deleteTransaction: handleDeleteTransaction,
    
    inventorySummary,
    salesSummary,
    purchaseSummary,
    refreshData,
  };

  return (
    <WarehouseContext.Provider value={value}>
      {children}
    </WarehouseContext.Provider>
  );
}

export function useWarehouse() {
  const context = useContext(WarehouseContext);
  if (!context) {
    throw new Error('useWarehouse must be used within WarehouseProvider');
  }
  return context;
}
