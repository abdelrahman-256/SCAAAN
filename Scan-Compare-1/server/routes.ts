import axios from "axios";
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import multer from "multer";
import * as XLSX from "xlsx";

const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // === Items Routes ===
  app.get(api.items.list.path, async (req, res) => {
    const items = await storage.getImportedItems();
    res.json(items);
  });

  app.delete(api.items.clear.path, async (req, res) => {
    await storage.clearImportedItems();
    res.status(204).send();
  });

  // === Scans Routes ===
  app.get(api.scans.list.path, async (req, res) => {
    const scans = await storage.getScans();
    res.json(scans);
  });

  app.post(api.scans.create.path, async (req, res) => {
    try {
      const input = api.scans.create.input.parse(req.body);
      const scan = await storage.createScan(input);
      res.status(201).json(scan);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete(api.scans.clear.path, async (req, res) => {
    await storage.clearScans();
    res.status(204).send();
  });

  // === Comparison Routes ===
  // --- Comparison Routes ---
  app.post("/api/compare", async (req, res) => {
    try {
      const { barcode } = req.body;
      
      // رابط الـ API اللي عملناه في أوراكل أبيكس
      const APEX_API_URL = 'https://apex.oracle.com/ords/abdelrahman_workspace1/v1/compare-item';

      // إرسال طلب لأوراكل لمقارنة الباركود مع شيت الإكسيل المرفوع هناك
      const response = await axios.post(APEX_API_URL, {
        scanned_barcode: barcode
      });

      // إرجاع النتيجة اللي جاية من أوراكل (Match Found / No Match)
      res.json(response.data);
      
    } catch (error: any) {
      console.error("خطأ في الاتصال بأوراكل:", error.message);
      res.status(500).json({ message: "فشل في الوصول لقاعدة بيانات أوراكل" });
    }
  });
  });

  // === Upload Route ===
  app.post(api.upload.path, upload.single('file'), async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    try {
      const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(sheet);

      if (!data || data.length === 0) {
        return res.status(400).json({ message: "Excel sheet is empty" });
      }

      // Map data to schema
      // Heuristic: Find columns that look like "barcode", "code", "sku"
      // If not found, check 1st column.
      
      const itemsToInsert = data.map((row: any) => {
        // Normalize keys to lowercase for searching
        const keys = Object.keys(row);
        const lowerKeys = keys.map(k => k.toLowerCase());

        const barcodeKeyIndex = lowerKeys.findIndex(k => 
          k.includes('barcode') || k.includes('code') || k.includes('sku') || k.includes('id')
        );
        
        const barcode = barcodeKeyIndex !== -1 ? String(row[keys[barcodeKeyIndex]]) : String(Object.values(row)[0]);

        const nameKeyIndex = lowerKeys.findIndex(k => 
          k.includes('name') || k.includes('desc') || k.includes('title') || k.includes('item')
        );
        const name = nameKeyIndex !== -1 ? String(row[keys[nameKeyIndex]]) : 'Unknown Item';

        const qtyKeyIndex = lowerKeys.findIndex(k => 
          k.includes('qty') || k.includes('quantity') || k.includes('count')
        );
        const quantity = qtyKeyIndex !== -1 ? Number(row[keys[qtyKeyIndex]]) : 1;

        return {
          barcode,
          name,
          quantity: isNaN(quantity) ? 1 : quantity,
          data: row // Save full row data for details
        };
      });

      await storage.clearImportedItems(); // Clear old data on new upload? User might want to append, but usually replace. Let's replace for simplicity.
      await storage.createImportedItems(itemsToInsert);

      res.json({ message: "Success", count: itemsToInsert.length });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ message: "Failed to process Excel file" });
    }
  });

  return httpServer;
}
