import { z } from 'zod';
import { insertImportedItemSchema, insertScannedItemSchema, importedItems, scannedItems } from './schema';

export const api = {
  items: {
    // List all expected items
    list: {
      method: 'GET' as const,
      path: '/api/items',
      responses: {
        200: z.array(z.custom<typeof importedItems.$inferSelect>()),
      },
    },
    // Clear all imported items
    clear: {
      method: 'DELETE' as const,
      path: '/api/items',
      responses: {
        204: z.void(),
      },
    },
  },
  scans: {
    // List all scans
    list: {
      method: 'GET' as const,
      path: '/api/scans',
      responses: {
        200: z.array(z.custom<typeof scannedItems.$inferSelect>()),
      },
    },
    // Submit a new scan
    create: {
      method: 'POST' as const,
      path: '/api/scans',
      input: insertScannedItemSchema,
      responses: {
        201: z.custom<typeof scannedItems.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
    // Clear all scans
    clear: {
      method: 'DELETE' as const,
      path: '/api/scans',
      responses: {
        204: z.void(),
      },
    },
  },
  comparison: {
    // Get comparison stats/dashboard data
    get: {
      method: 'GET' as const,
      path: '/api/comparison',
      responses: {
        200: z.object({
          totalExpected: z.number(),
          totalScanned: z.number(),
          matchRate: z.number(),
          missingCount: z.number(),
          extraCount: z.number(),
          matches: z.array(z.object({
            barcode: z.string(),
            name: z.string().optional(),
            expected: z.number(),
            scanned: z.number(),
            status: z.enum(['matched', 'missing', 'extra', 'partial']),
          })),
        }),
      },
    },
  },
  // Separate endpoint for file upload logic (multipart/form-data)
  // We won't strictly type the multipart body here as it's handled by middleware
  upload: {
    method: 'POST' as const,
    path: '/api/upload',
    responses: {
      200: z.object({ message: z.string(), count: z.number() }),
      400: z.object({ message: z.string() }),
    },
  }
};

export type ComparisonStatsResponse = z.infer<typeof api.comparison.get.responses[200]>;
