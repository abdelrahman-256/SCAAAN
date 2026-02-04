import { db } from "./db";
import { 
  importedItems, scannedItems,
  type InsertImportedItem, type InsertScannedItem,
  type ImportedItem, type ScannedItem,
  type ComparisonStats 
} from "@shared/schema";
import { eq, sql } from "drizzle-orm";

export interface IStorage {
  // Imports
  createImportedItems(items: InsertImportedItem[]): Promise<void>;
  getImportedItems(): Promise<ImportedItem[]>;
  clearImportedItems(): Promise<void>;

  // Scans
  createScan(scan: InsertScannedItem): Promise<ScannedItem>;
  getScans(): Promise<ScannedItem[]>;
  clearScans(): Promise<void>;

  // Stats
  getComparisonStats(): Promise<ComparisonStats>;
}

export class DatabaseStorage implements IStorage {
  async createImportedItems(items: InsertImportedItem[]): Promise<void> {
    if (items.length === 0) return;
    // Batch insert
    await db.insert(importedItems).values(items);
  }

  async getImportedItems(): Promise<ImportedItem[]> {
    return await db.select().from(importedItems);
  }

  async clearImportedItems(): Promise<void> {
    await db.delete(importedItems);
  }

  async createScan(scan: InsertScannedItem): Promise<ScannedItem> {
    const [newItem] = await db.insert(scannedItems).values(scan).returning();
    return newItem;
  }

  async getScans(): Promise<ScannedItem[]> {
    return await db.select().from(scannedItems);
  }

  async clearScans(): Promise<void> {
    await db.delete(scannedItems);
  }

  async getComparisonStats(): Promise<ComparisonStats> {
    const imported = await this.getImportedItems();
    const scanned = await this.getScans();

    // Group scanned by barcode
    const scannedCounts = new Map<string, number>();
    for (const s of scanned) {
      scannedCounts.set(s.barcode, (scannedCounts.get(s.barcode) || 0) + 1);
    }

    // Group imported by barcode (handle duplicates in excel if any, usually distinct)
    const importedMap = new Map<string, ImportedItem & { processed?: boolean }>();
    let totalExpected = 0;
    
    for (const i of imported) {
      // If duplicate barcode in excel, we just sum up quantity or overwrite? 
      // Let's assume unique barcode rows for now, or just take the last one.
      importedMap.set(i.barcode, i);
      totalExpected += (i.quantity || 1);
    }

    const matches: ComparisonStats['matches'] = [];
    let totalScanned = scanned.length;
    let matchCount = 0;
    let missingCount = 0;
    let extraCount = 0;

    // 1. Check all imported items against scans
    for (const [barcode, item] of importedMap.entries()) {
      const scannedQty = scannedCounts.get(barcode) || 0;
      const expectedQty = item.quantity || 1;

      let status: 'matched' | 'missing' | 'partial' | 'extra' = 'missing';

      if (scannedQty === 0) {
        status = 'missing';
        missingCount++;
      } else if (scannedQty === expectedQty) {
        status = 'matched';
      } else if (scannedQty < expectedQty) {
        status = 'partial';
      } else {
        status = 'extra';
      }

      if (scannedQty > 0) {
          // If we scanned it at all, does it count towards "match rate"? 
          // Usually match rate is based on unique items found vs expected.
          // Let's define match rate as % of expected items that have been fully or partially scanned.
      }

      matches.push({
        barcode,
        name: item.name || 'Unknown',
        expected: expectedQty,
        scanned: scannedQty,
        status
      });

      // Remove from scannedCounts so we can find the "pure extras" later
      scannedCounts.delete(barcode);
    }

    // 2. Any remaining scanned items are "extra" (not in excel at all)
    for (const [barcode, qty] of scannedCounts.entries()) {
      matches.push({
        barcode,
        name: 'Unknown (Not in Excel)',
        expected: 0,
        scanned: qty,
        status: 'extra'
      });
      extraCount++;
    }

    // Calculate match rate: (Items fully matched) / Total Expected Items
    // Or maybe just (Items found) / (Total Unique Expected Items)
    const itemsFound = matches.filter(m => m.expected > 0 && m.scanned > 0).length;
    const totalUniqueExpected = importedMap.size;
    const matchRate = totalUniqueExpected > 0 ? Math.round((itemsFound / totalUniqueExpected) * 100) : 0;

    return {
      totalExpected,
      totalScanned,
      matchRate,
      missingCount,
      extraCount,
      matches
    };
  }
}

export const storage = new DatabaseStorage();
