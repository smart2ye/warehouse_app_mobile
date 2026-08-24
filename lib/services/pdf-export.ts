/**
 * إنشاء ومشاركة تقارير PDF عبر Expo Print وExpo Sharing.
 */

import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import {
  createInventoryReport,
  createMovementHistoryReport,
  createMovementReport,
  generateHTMLContent,
  reportDeveloperFooter,
} from './report-format';
import type { ReportData } from './report-format';

export type { ReportData };
export { createInventoryReport, createMovementHistoryReport, createMovementReport, generateHTMLContent, reportDeveloperFooter };

/** ينشئ ملف PDF حقيقياً على iOS وAndroid، ويفتح نافذة الطباعة كحل احتياطي على الويب. */
export async function exportReportToPDF(report: ReportData): Promise<{ uri: string; shared: boolean }> {
  const html = generateHTMLContent(report);

  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return { uri: '', shared: false };
  }

  const { uri } = await Print.printToFileAsync({ html });
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: report.title,
      UTI: 'com.adobe.pdf',
    });
  }
  return { uri, shared: canShare };
}
