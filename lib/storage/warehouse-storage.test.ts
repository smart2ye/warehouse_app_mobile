import { describe, it, expect, beforeEach, vi } from 'vitest';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as WarehouseStorage from './warehouse-storage';

// Mock AsyncStorage
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
  },
}));

const mockAsyncStorage = AsyncStorage as any;

describe('WarehouseStorage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Items Management', () => {
    it('should get items from storage', async () => {
      const mockItems = [
        {
          id: '1',
          name: 'Item 1',
          description: 'Test item',
          quantity: 10,
          price: 100,
          supplierId: 'supplier1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockItems));

      const items = await WarehouseStorage.getItems();
      expect(items).toHaveLength(1);
      expect(items[0].name).toBe('Item 1');
    });

    it('should add a new item', async () => {
      mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify([]));
      mockAsyncStorage.setItem.mockResolvedValue(undefined);

      const newItem = {
        name: 'New Item',
        description: 'A new test item',
        quantity: 5,
        price: 50,
        supplierId: 'supplier1',
      };

      const result = await WarehouseStorage.addItem(newItem);

      expect(result.name).toBe('New Item');
      expect(result.id).toBeDefined();
      expect(result.createdAt).toBeDefined();
      expect(mockAsyncStorage.setItem).toHaveBeenCalled();
    });

    it('should delete an item', async () => {
      const mockItems = [
        {
          id: '1',
          name: 'Item 1',
          description: 'Test item',
          quantity: 10,
          price: 100,
          supplierId: 'supplier1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockItems));
      mockAsyncStorage.setItem.mockResolvedValue(undefined);

      const result = await WarehouseStorage.deleteItem('1');

      expect(result).toBe(true);
      expect(mockAsyncStorage.setItem).toHaveBeenCalled();
    });
  });

  describe('Customers Management', () => {
    it('should get customers from storage', async () => {
      const mockCustomers = [
        {
          id: '1',
          name: 'Customer 1',
          phone: '123456789',
          email: 'customer@example.com',
          address: 'Street 1',
          city: 'City 1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockCustomers));

      const customers = await WarehouseStorage.getCustomers();
      expect(customers).toHaveLength(1);
      expect(customers[0].name).toBe('Customer 1');
    });

    it('should add a new customer', async () => {
      mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify([]));
      mockAsyncStorage.setItem.mockResolvedValue(undefined);

      const newCustomer = {
        name: 'New Customer',
        phone: '987654321',
        email: 'new@example.com',
        address: 'New Street',
        city: 'New City',
      };

      const result = await WarehouseStorage.addCustomer(newCustomer);

      expect(result.name).toBe('New Customer');
      expect(result.id).toBeDefined();
      expect(mockAsyncStorage.setItem).toHaveBeenCalled();
    });
  });

  describe('Suppliers Management', () => {
    it('should get suppliers from storage', async () => {
      const mockSuppliers = [
        {
          id: '1',
          name: 'Supplier 1',
          phone: '123456789',
          email: 'supplier@example.com',
          address: 'Street 1',
          city: 'City 1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockSuppliers));

      const suppliers = await WarehouseStorage.getSuppliers();
      expect(suppliers).toHaveLength(1);
      expect(suppliers[0].name).toBe('Supplier 1');
    });

    it('should add a new supplier', async () => {
      mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify([]));
      mockAsyncStorage.setItem.mockResolvedValue(undefined);

      const newSupplier = {
        name: 'New Supplier',
        phone: '987654321',
        email: 'new@example.com',
        address: 'New Street',
        city: 'New City',
      };

      const result = await WarehouseStorage.addSupplier(newSupplier);

      expect(result.name).toBe('New Supplier');
      expect(result.id).toBeDefined();
      expect(mockAsyncStorage.setItem).toHaveBeenCalled();
    });
  });

  describe('Transactions Management', () => {
    it('should get transactions from storage', async () => {
      const mockTransactions = [
        {
          id: '1',
          type: 'purchase' as const,
          itemId: 'item1',
          quantity: 5,
          price: 100,
          supplierId: 'supplier1',
          date: new Date(),
          notes: 'Test transaction',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockTransactions));

      const transactions = await WarehouseStorage.getTransactions();
      expect(transactions).toHaveLength(1);
      expect(transactions[0].type).toBe('purchase');
    });

    it('should add a new transaction', async () => {
      mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify([]));
      mockAsyncStorage.setItem.mockResolvedValue(undefined);

      const newTransaction = {
        type: 'purchase' as const,
        itemId: 'item1',
        quantity: 10,
        price: 50,
        supplierId: 'supplier1',
        date: new Date(),
        notes: 'New transaction',
      };

      const result = await WarehouseStorage.addTransaction(newTransaction);

      expect(result.type).toBe('purchase');
      expect(result.id).toBeDefined();
      expect(mockAsyncStorage.setItem).toHaveBeenCalled();
    });
  });

  describe('Inventory Summary', () => {
    it('should calculate inventory summary', async () => {
      const mockItems = [
        {
          id: '1',
          name: 'Item 1',
          description: 'Test item',
          quantity: 10,
          price: 100,
          supplierId: 'supplier1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '2',
          name: 'Item 2',
          description: 'Test item 2',
          quantity: 5,
          price: 50,
          supplierId: 'supplier1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockItems));

      const summary = await WarehouseStorage.getInventorySummary();

      expect(summary.totalItems).toBe(2);
      expect(summary.totalValue).toBe(1250); // (10 * 100) + (5 * 50)
      expect(summary.lowStockItems).toHaveLength(1); // Only Item 2 has quantity < 10
    });
  });
});
