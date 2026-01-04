/**
 * نماذج البيانات الأساسية لتطبيق إدارة المخازن
 */

export interface Item {
  id: string;
  name: string;
  description: string;
  quantity: number;
  price: number;
  supplierId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Transaction {
  id: string;
  type: 'purchase' | 'sale';
  itemId: string;
  quantity: number;
  price: number;
  customerId?: string;
  supplierId?: string;
  date: Date;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface InventoryReport {
  totalItems: number;
  totalValue: number;
  items: Item[];
  lowStockItems: Item[];
}

export interface SalesReport {
  totalSales: number;
  totalQuantity: number;
  transactions: Transaction[];
  topCustomers: Customer[];
}

export interface PurchaseReport {
  totalPurchases: number;
  totalQuantity: number;
  transactions: Transaction[];
  topSuppliers: Supplier[];
}
