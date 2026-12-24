/**
 * نماذج البيانات الأساسية لتطبيق إدارة المخازن.
 * يعتمد التطبيق على الكميات فقط دون أي تسعير.
 */

export interface Category {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Item {
  id: string;
  name: string;
  description?: string;
  categoryId: string;
  currentQuantity: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Movement {
  id: string;
  type: 'incoming' | 'outgoing' | 'returned';
  itemId: string;
  quantity: number;
  /** Shared identifier for movements saved together in one operation. */
  transactionId?: string;
  customerName?: string;
  invoiceNumber?: string;
  notes?: string;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

export interface InventorySummary {
  totalItems: number;
  items: Array<{
    id: string;
    name: string;
    category: string;
    currentQuantity: number;
  }>;
}

export interface MovementSummary {
  totalQuantity: number;
  movements: Array<{
    date: Date | string;
    itemName: string;
    quantity: number;
    notes?: string;
    type?: Movement['type'];
  }>;
}

export interface MovementHistorySummary {
  incomingTotal: number;
  outgoingTotal: number;
  returnedTotal: number;
  movements: Movement[];
}

// التوافق مع أي ملفات قديمة لا تزال في المشروع أثناء التحديث.
export type Transaction = Movement;
export type Customer = never;
export type Supplier = never;
