import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

// Items imported from the Excel sheet (The "Expected" state)
export const importedItems = pgTable("imported_items", {
  id: serial("id").primaryKey(),
  barcode: text("barcode").notNull(), // Main identifier
  name: text("name"),                 // Product Name
  quantity: integer("quantity").default(1), // Expected quantity
  data: jsonb("data"),                // Store all other excel columns flexibly
  createdAt: timestamp("created_at").defaultNow(),
});

// Items scanned by the user (The "Actual" state)
export const scannedItems = pgTable("scanned_items", {
  id: serial("id").primaryKey(),
  barcode: text("barcode").notNull(),
  scannedAt: timestamp("scanned_at").defaultNow(),
});

// === SCHEMAS ===

export const insertImportedItemSchema = createInsertSchema(importedItems).omit({ 
  id: true, 
  createdAt: true 
});

export const insertScannedItemSchema = createInsertSchema(scannedItems).omit({ 
  id: true, 
  scannedAt: true 
});

// === API TYPES ===

export type ImportedItem = typeof importedItems.$inferSelect;
export type ScannedItem = typeof scannedItems.$inferSelect;
export type InsertImportedItem = z.infer<typeof insertImportedItemSchema>;
export type InsertScannedItem = z.infer<typeof insertScannedItemSchema>;

// Comparison Stats Type
export interface ComparisonStats {
  totalExpected: number;
  totalScanned: number;
  matchRate: number;
  missingCount: number;
  extraCount: number;
  matches: Array<{
    barcode: string;
    name: string;
    expected: number;
    scanned: number;
    status: 'matched' | 'missing' | 'extra' | 'partial';
  }>;
}
