/**
 * خدمة إدارة البيانات المحلية باستخدام AsyncStorage
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Item, Customer, Supplier, Transaction } from '@/lib/types/warehouse';

const STORAGE_KEYS = {
  ITEMS: 'warehouse_items',
  CUSTOMERS: 'warehouse_customers',
  SUPPLIERS: 'warehouse_suppliers',
  TRANSACTIONS: 'warehouse_transactions',
};

// ============= العناصر (Items) =============

export async function getItems(): Promise<Item[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.ITEMS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting items:', error);
    return [];
  }
}

export async function addItem(item: Omit<Item, 'id' | 'createdAt' | 'updatedAt'>): Promise<Item> {
  try {
    const items = await getItems();
    const newItem: Item = {
      ...item,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    items.push(newItem);
    await AsyncStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
    return newItem;
  } catch (error) {
    console.error('Error adding item:', error);
    throw error;
  }
}

export async function updateItem(id: string, updates: Partial<Item>): Promise<Item | null> {
  try {
    const items = await getItems();
    const index = items.findIndex(item => item.id === id);
    if (index === -1) return null;
    
    items[index] = {
      ...items[index],
      ...updates,
      updatedAt: new Date(),
    };
    await AsyncStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
    return items[index];
  } catch (error) {
    console.error('Error updating item:', error);
    throw error;
  }
}

export async function deleteItem(id: string): Promise<boolean> {
  try {
    const items = await getItems();
    const filtered = items.filter(item => item.id !== id);
    await AsyncStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Error deleting item:', error);
    throw error;
  }
}

export async function getItemById(id: string): Promise<Item | null> {
  try {
    const items = await getItems();
    return items.find(item => item.id === id) || null;
  } catch (error) {
    console.error('Error getting item:', error);
    return null;
  }
}

// ============= العملاء (Customers) =============

export async function getCustomers(): Promise<Customer[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.CUSTOMERS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting customers:', error);
    return [];
  }
}

export async function addCustomer(customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>): Promise<Customer> {
  try {
    const customers = await getCustomers();
    const newCustomer: Customer = {
      ...customer,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    customers.push(newCustomer);
    await AsyncStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
    return newCustomer;
  } catch (error) {
    console.error('Error adding customer:', error);
    throw error;
  }
}

export async function updateCustomer(id: string, updates: Partial<Customer>): Promise<Customer | null> {
  try {
    const customers = await getCustomers();
    const index = customers.findIndex(c => c.id === id);
    if (index === -1) return null;
    
    customers[index] = {
      ...customers[index],
      ...updates,
      updatedAt: new Date(),
    };
    await AsyncStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
    return customers[index];
  } catch (error) {
    console.error('Error updating customer:', error);
    throw error;
  }
}

export async function deleteCustomer(id: string): Promise<boolean> {
  try {
    const customers = await getCustomers();
    const filtered = customers.filter(c => c.id !== id);
    await AsyncStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Error deleting customer:', error);
    throw error;
  }
}

export async function getCustomerById(id: string): Promise<Customer | null> {
  try {
    const customers = await getCustomers();
    return customers.find(c => c.id === id) || null;
  } catch (error) {
    console.error('Error getting customer:', error);
    return null;
  }
}

// ============= الموردين (Suppliers) =============

export async function getSuppliers(): Promise<Supplier[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SUPPLIERS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting suppliers:', error);
    return [];
  }
}

export async function addSupplier(supplier: Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>): Promise<Supplier> {
  try {
    const suppliers = await getSuppliers();
    const newSupplier: Supplier = {
      ...supplier,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    suppliers.push(newSupplier);
    await AsyncStorage.setItem(STORAGE_KEYS.SUPPLIERS, JSON.stringify(suppliers));
    return newSupplier;
  } catch (error) {
    console.error('Error adding supplier:', error);
    throw error;
  }
}

export async function updateSupplier(id: string, updates: Partial<Supplier>): Promise<Supplier | null> {
  try {
    const suppliers = await getSuppliers();
    const index = suppliers.findIndex(s => s.id === id);
    if (index === -1) return null;
    
    suppliers[index] = {
      ...suppliers[index],
      ...updates,
      updatedAt: new Date(),
    };
    await AsyncStorage.setItem(STORAGE_KEYS.SUPPLIERS, JSON.stringify(suppliers));
    return suppliers[index];
  } catch (error) {
    console.error('Error updating supplier:', error);
    throw error;
  }
}

export async function deleteSupplier(id: string): Promise<boolean> {
  try {
    const suppliers = await getSuppliers();
    const filtered = suppliers.filter(s => s.id !== id);
    await AsyncStorage.setItem(STORAGE_KEYS.SUPPLIERS, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Error deleting supplier:', error);
    throw error;
  }
}

export async function getSupplierById(id: string): Promise<Supplier | null> {
  try {
    const suppliers = await getSuppliers();
    return suppliers.find(s => s.id === id) || null;
  } catch (error) {
    console.error('Error getting supplier:', error);
    return null;
  }
}

// ============= المعاملات (Transactions) =============

export async function getTransactions(): Promise<Transaction[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting transactions:', error);
    return [];
  }
}

export async function addTransaction(transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>): Promise<Transaction> {
  try {
    const transactions = await getTransactions();
    const newTransaction: Transaction = {
      ...transaction,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    transactions.push(newTransaction);
    await AsyncStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
    
    // تحديث كمية العنصر
    if (transaction.type === 'purchase') {
      await updateItem(transaction.itemId, {
        quantity: (await getItemById(transaction.itemId))?.quantity || 0 + transaction.quantity,
      });
    } else if (transaction.type === 'sale') {
      const item = await getItemById(transaction.itemId);
      if (item) {
        await updateItem(transaction.itemId, {
          quantity: Math.max(0, item.quantity - transaction.quantity),
        });
      }
    }
    
    return newTransaction;
  } catch (error) {
    console.error('Error adding transaction:', error);
    throw error;
  }
}

export async function deleteTransaction(id: string): Promise<boolean> {
  try {
    const transactions = await getTransactions();
    const transaction = transactions.find(t => t.id === id);
    
    if (transaction) {
      // عكس تأثير المعاملة على المخزون
      if (transaction.type === 'purchase') {
        const item = await getItemById(transaction.itemId);
        if (item) {
          await updateItem(transaction.itemId, {
            quantity: Math.max(0, item.quantity - transaction.quantity),
          });
        }
      } else if (transaction.type === 'sale') {
        const item = await getItemById(transaction.itemId);
        if (item) {
          await updateItem(transaction.itemId, {
            quantity: item.quantity + transaction.quantity,
          });
        }
      }
    }
    
    const filtered = transactions.filter(t => t.id !== id);
    await AsyncStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Error deleting transaction:', error);
    throw error;
  }
}

export async function getTransactionById(id: string): Promise<Transaction | null> {
  try {
    const transactions = await getTransactions();
    return transactions.find(t => t.id === id) || null;
  } catch (error) {
    console.error('Error getting transaction:', error);
    return null;
  }
}

// ============= الإحصائيات =============

export async function getInventorySummary() {
  try {
    const items = await getItems();
    const totalItems = items.length;
    const totalValue = items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    const lowStockItems = items.filter(item => item.quantity < 10);
    
    return {
      totalItems,
      totalValue,
      lowStockItems,
      items,
    };
  } catch (error) {
    console.error('Error getting inventory summary:', error);
    return {
      totalItems: 0,
      totalValue: 0,
      lowStockItems: [],
      items: [],
    };
  }
}

export async function getSalesSummary() {
  try {
    const transactions = await getTransactions();
    const sales = transactions.filter(t => t.type === 'sale');
    const totalSales = sales.reduce((sum, t) => sum + (t.quantity * t.price), 0);
    const totalQuantity = sales.reduce((sum, t) => sum + t.quantity, 0);
    
    return {
      totalSales,
      totalQuantity,
      transactions: sales,
    };
  } catch (error) {
    console.error('Error getting sales summary:', error);
    return {
      totalSales: 0,
      totalQuantity: 0,
      transactions: [],
    };
  }
}

export async function getPurchaseSummary() {
  try {
    const transactions = await getTransactions();
    const purchases = transactions.filter(t => t.type === 'purchase');
    const totalPurchases = purchases.reduce((sum, t) => sum + (t.quantity * t.price), 0);
    const totalQuantity = purchases.reduce((sum, t) => sum + t.quantity, 0);
    
    return {
      totalPurchases,
      totalQuantity,
      transactions: purchases,
    };
  } catch (error) {
    console.error('Error getting purchase summary:', error);
    return {
      totalPurchases: 0,
      totalQuantity: 0,
      transactions: [],
    };
  }
}
