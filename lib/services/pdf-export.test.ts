import { describe, expect, it } from 'vitest';
import { createInventoryReport, createMovementReport, generateHTMLContent } from './report-format';

const category = {
  id: 'cat-1',
  name: 'مواد غذائية',
  createdAt: new Date('2026-08-01'),
  updatedAt: new Date('2026-08-01'),
};

const item = {
  id: 'item-1',
  name: 'أرز',
  categoryId: 'cat-1',
  currentQuantity: 12,
  createdAt: new Date('2026-08-01'),
  updatedAt: new Date('2026-08-01'),
};

describe('pdf report service', () => {
  it('creates an inventory report with quantities and no pricing fields', () => {
    const report = createInventoryReport([item], [category]);
    const html = generateHTMLContent(report);

    expect(report.data.items?.[0]).toMatchObject({ name: 'أرز', category: 'مواد غذائية', currentQuantity: 12 });
    expect(html).toContain('تقرير المخزون الحالي');
    expect(html).toContain('الكمية الحالية');
    expect(html).not.toContain('price');
    expect(html).not.toContain('السعر');
    expect(html).not.toContain('totalValue');
  });

  it('includes movement type, date, quantity and notes in the movement report', () => {
    const report = createMovementReport([
      {
        id: 'movement-1',
        type: 'incoming',
        itemId: 'item-1',
        quantity: 5,
        notes: 'توريد أسبوعي',
        date: new Date('2026-08-10T09:00:00'),
        createdAt: new Date('2026-08-10T09:00:00'),
        updatedAt: new Date('2026-08-10T09:00:00'),
      },
    ], [item], 'تقرير الوارد');
    const html = generateHTMLContent(report);

    expect(html).toContain('وارد');
    expect(html).toContain('توريد أسبوعي');
    expect(html).toContain('5');
    expect(html).toContain('التاريخ');
  });
});
