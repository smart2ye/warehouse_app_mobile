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

  it('includes the performer and a validated signature in movement reports', () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="120" viewBox="0 0 320 120"><path d="M1,2 L30,40" fill="none" stroke="#111827" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const signatureSnapshot = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

    const report = createMovementReport([{
      id: 'movement-signed',
      type: 'incoming',
      itemId: 'item-1',
      quantity: 3,
      notes: '',
      date: new Date('2026-12-25T09:00:00'),
      createdAt: new Date('2026-12-25T09:00:00'),
      updatedAt: new Date('2026-12-25T09:00:00'),
      performedBy: {
        userId: 'user-1',
        displayName: '<اسم المنفذ>',
      },
      signatureSnapshot,
    }], [item], 'تقرير حركة');

    const html = generateHTMLContent(report);

    expect(html).toContain('المنفذ');
    expect(html).toContain('التوقيع');
    expect(html).toContain('&lt;اسم المنفذ&gt;');
    expect(html).not.toContain('<اسم المنفذ>');
    expect(html).toContain('<img src="data:image/svg+xml;charset=utf-8,');
  });

  it('supports old movements without performer or signature data', () => {
    const report = createMovementReport([{
      id: 'movement-old',
      type: 'outgoing',
      itemId: 'item-1',
      quantity: 1,
      notes: 'حركة قديمة',
      date: new Date('2026-08-10T09:00:00'),
      createdAt: new Date('2026-08-10T09:00:00'),
      updatedAt: new Date('2026-08-10T09:00:00'),
    }], [item], 'تقرير الحركات القديمة');

    const html = generateHTMLContent(report);

    expect(html).toContain('حركة قديمة');
    expect(html).toContain('المنفذ');
    expect(html).toContain('التوقيع');
    expect(html).not.toContain('<img src=');
  });

});
