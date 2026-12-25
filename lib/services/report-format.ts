import { Category, Item, Movement } from '@/lib/types/warehouse';

export interface ReportData {
  title: string;
  generatedAt: string;
  data: {
    totalItems?: number;
    items?: Array<{ name: string; category: string; currentQuantity: number }>;
    totalQuantity?: number;
    movements?: Array<{
      date: Date | string;
      itemName: string;
      quantity: number;
      notes?: string;
      type?: Movement['type'];
      performedBy?: Movement['performedBy'];
      signatureSnapshot?: string | null;
    }>;
    incomingTotal?: number;
    outgoingTotal?: number;
    returnedTotal?: number;
  };
}

const DEVELOPER_FOOTER = 'المطور: عبدالقادر مهدلي | الحلول الذكية للتسويق الرقمي ©2026';

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatDate(value: Date | string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleDateString('ar-SA');
}

function movementTypeLabel(type?: Movement['type']): string {
  if (type === 'incoming') return 'وارد';
  if (type === 'outgoing') return 'منصرف';
  if (type === 'returned') return 'مرتجع';
  return '-';
}

function safeSignatureData(value?: string | null): string | null {
  const prefix = 'data:image/svg+xml;charset=utf-8,';
  if (!value || value.length > 100000 || !value.startsWith(prefix)) return null;

  try {
    const svg = decodeURIComponent(value.slice(prefix.length));
    const validSvg =
      /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="\d+(?:\.\d+)?" height="120" viewBox="0 0 \d+(?:\.\d+)? 120"><path d="[MmLl0-9.,\s-]+" fill="none" stroke="#111827" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"\/><\/svg>$/.test(svg);

    return validSvg ? value : null;
  } catch {
    return null;
  }
}

function generateTableHTML(data: ReportData['data']): string {
  if (data.items) {
    const rows = data.items.length
      ? data.items.map(item => `<tr><td>${escapeHtml(item.name)}</td><td>${escapeHtml(item.category)}</td><td>${escapeHtml(item.currentQuantity)}</td></tr>`).join('')
      : '<tr><td colspan="3">لا توجد أصناف</td></tr>';
    return `<table><thead><tr><th>الصنف</th><th>الفئة</th><th>الكمية الحالية</th></tr></thead><tbody>${rows}</tbody></table><div class="summary"><strong>عدد الأصناف:</strong> ${escapeHtml(data.totalItems ?? 0)}</div>`;
  }

  if (data.movements) {
    const hasType = data.movements.some(row => row.type);
    const rows = data.movements.length
      ? data.movements.map(movement => {
          const signature = safeSignatureData(movement.signatureSnapshot);
          const signatureCell = signature
            ? `<img src="${escapeHtml(signature)}" alt="توقيع المنفذ" style="width:100px;height:42px;object-fit:contain" />`
            : '-';
          return `<tr>
            <td>${escapeHtml(formatDate(movement.date))}</td>
            ${hasType ? `<td>${escapeHtml(movementTypeLabel(movement.type))}</td>` : ''}
            <td>${escapeHtml(movement.itemName)}</td>
            <td>${escapeHtml(movement.quantity)}</td>
            <td>${escapeHtml(movement.notes || '-')}</td>
            <td>${escapeHtml(movement.performedBy?.displayName || '-')}</td>
            <td>${signatureCell}</td>
          </tr>`;
        }).join('')
      : `<tr><td colspan="${hasType ? 7 : 6}">لا توجد حركات</td></tr>`;

    const totals = data.incomingTotal !== undefined || data.outgoingTotal !== undefined || data.returnedTotal !== undefined
      ? `<div class="summary"><strong>الوارد:</strong> ${escapeHtml(data.incomingTotal ?? 0)} <span class="summary-separator">|</span> <strong>المنصرف:</strong> ${escapeHtml(data.outgoingTotal ?? 0)} <span class="summary-separator">|</span> <strong>المرتجع:</strong> ${escapeHtml(data.returnedTotal ?? 0)}</div>`
      : `<div class="summary"><strong>إجمالي الكمية:</strong> ${escapeHtml(data.totalQuantity ?? 0)} <span class="summary-separator">|</span> <strong>عدد الحركات:</strong> ${escapeHtml(data.movements.length)}</div>`;

    return `<table class="movement-table ${hasType ? "movement-table-with-type" : "movement-table-without-type"}"><thead><tr><th>التاريخ</th>${hasType ? '<th>نوع الحركة</th>' : ''}<th>الصنف</th><th>الكمية</th><th>الملاحظات</th><th>المنفذ</th><th>التوقيع</th></tr></thead><tbody>${rows}</tbody></table>${totals}`;
  }

  if (data.incomingTotal !== undefined || data.outgoingTotal !== undefined || data.returnedTotal !== undefined) {
    return `<div class="summary summary-grid"><div><strong>إجمالي الوارد</strong><span>${escapeHtml(data.incomingTotal ?? 0)}</span></div><div><strong>إجمالي المنصرف</strong><span>${escapeHtml(data.outgoingTotal ?? 0)}</span></div><div><strong>إجمالي المرتجع</strong><span>${escapeHtml(data.returnedTotal ?? 0)}</span></div></div>`;
  }

  return '<p class="empty">لا توجد بيانات لهذا التقرير</p>';
}
export function generateHTMLContent(report: ReportData): string {
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><style>
    @page { size: A4; margin: 18mm; } * { box-sizing: border-box; }
    body { font-family: Arial, Tahoma, sans-serif; direction: rtl; color: #17202a; margin: 0; font-size: 12px; }
    .header { border-bottom: 3px solid #0a7ea4; padding-bottom: 14px; margin-bottom: 20px; } h1 { color: #0a607c; margin: 0 0 6px; font-size: 24px; } .meta { color: #5f6b73; font-size: 11px; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; } th { background: #0a7ea4; color: #fff; padding: 9px 8px; border: 1px solid #075a75; } td { padding: 8px; border: 1px solid #cfd8dc; text-align: right; } tr:nth-child(even) { background: #f4f8fa; }
    .summary { margin-top: 16px; background: #eaf5f8; border-right: 4px solid #0a7ea4; padding: 12px; color: #16404d; } .summary-separator { margin: 0 8px; color: #8aa1aa; } .summary-grid { display: flex; gap: 12px; justify-content: space-between; } .summary-grid div { flex: 1; text-align: center; } .summary-grid strong, .summary-grid span { display: block; } .summary-grid span { margin-top: 5px; font-size: 18px; color: #0a607c; font-weight: bold; } .empty { text-align: center; color: #69777f; padding: 24px; } .footer { margin-top: 34px; padding-top: 10px; border-top: 1px solid #cfd8dc; text-align: center; color: #69777f; font-size: 10px; }


/* توزيع أعمدة تقرير الحركات */
.movement-table-with-type th:nth-child(1),
.movement-table-with-type td:nth-child(1) { width: 11%; }

.movement-table-with-type th:nth-child(2),
.movement-table-with-type td:nth-child(2) { width: 10%; }

.movement-table-with-type th:nth-child(3),
.movement-table-with-type td:nth-child(3) { width: 17%; }

.movement-table-with-type th:nth-child(4),
.movement-table-with-type td:nth-child(4) { width: 7%; }

.movement-table-with-type th:nth-child(5),
.movement-table-with-type td:nth-child(5) { width: 19%; }

.movement-table-with-type th:nth-child(6),
.movement-table-with-type td:nth-child(6) { width: 17%; }

.movement-table-with-type th:nth-child(7),
.movement-table-with-type td:nth-child(7) { width: 19%; }

.movement-table-without-type th:nth-child(1),
.movement-table-without-type td:nth-child(1) { width: 12%; }

.movement-table-without-type th:nth-child(2),
.movement-table-without-type td:nth-child(2) { width: 20%; }

.movement-table-without-type th:nth-child(3),
.movement-table-without-type td:nth-child(3) { width: 8%; }

.movement-table-without-type th:nth-child(4),
.movement-table-without-type td:nth-child(4) { width: 20%; }

.movement-table-without-type th:nth-child(5),
.movement-table-without-type td:nth-child(5) { width: 18%; }

.movement-table-without-type th:nth-child(6),
.movement-table-without-type td:nth-child(6) { width: 22%; }

.movement-table {
  table-layout: fixed;
  font-size: 9px;
  margin-top: 12px;
  page-break-inside: auto;
}

.movement-table th {
  padding: 6px 3px;
  overflow-wrap: anywhere;
}

.movement-table td {
  padding: 5px 3px;
  overflow-wrap: anywhere;
  vertical-align: middle;
}

.movement-table tr {
  page-break-inside: avoid;
  break-inside: avoid;
}

.movement-table td img {
  display: block;
  width: 75px;
  height: 35px;
  object-fit: contain;
  margin: auto;
}

@media print {
  .movement-table thead {
    display: table-header-group;
  }
}
</style></head><body><div class="header"><h1>${escapeHtml(report.title)}</h1><div class="meta">تاريخ إنشاء التقرير: ${escapeHtml(report.generatedAt)}</div></div>${generateTableHTML(report.data)}<div class="footer">${escapeHtml(DEVELOPER_FOOTER)}</div></body></html>`;
}

export function createInventoryReport(items: Item[], categories: Category[]): ReportData {
  return {
    title: 'تقرير المخزون الحالي',
    generatedAt: new Date().toLocaleString('ar-SA'),
    data: {
      totalItems: items.length,
      items: items.map(item => ({ name: item.name, category: categories.find(category => category.id === item.categoryId)?.name || 'غير محدد', currentQuantity: item.currentQuantity })),
    },
  };
}

export function createMovementReport(movements: Movement[], items: Item[], title: string): ReportData {
  return {
    title,
    generatedAt: new Date().toLocaleString('ar-SA'),
    data: {
      totalQuantity: movements.reduce((sum, movement) => sum + movement.quantity, 0),
      movements: movements.map(movement => ({
        date: movement.date,
        itemName: items.find(item => item.id === movement.itemId)?.name || 'عنصر محذوف',
        quantity: movement.quantity,
        notes: movement.notes,
        type: movement.type,
        performedBy: movement.performedBy,
        signatureSnapshot: movement.signatureSnapshot,
      })),
    },
  };
}

export function createMovementHistoryReport(movements: Movement[], items: Item[]): ReportData {
  const report = createMovementReport(movements, items, 'تقرير حركة المخزون');
  return {
    ...report,
    data: {
      ...report.data,
      incomingTotal: movements.filter(movement => movement.type === 'incoming').reduce((sum, movement) => sum + movement.quantity, 0),
      outgoingTotal: movements.filter(movement => movement.type === 'outgoing').reduce((sum, movement) => sum + movement.quantity, 0),
      returnedTotal: movements.filter(movement => movement.type === 'returned').reduce((sum, movement) => sum + movement.quantity, 0),
    },
  };
}

export const reportDeveloperFooter = DEVELOPER_FOOTER;
