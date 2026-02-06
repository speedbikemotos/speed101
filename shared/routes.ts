
import { z } from 'zod';
import { insertSaleSchema, sales, CARTE_GRISE_STATUS, PAYMENT_MONTHS } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  sales: {
    list: {
      method: 'GET' as const,
      path: '/api/sales',
      responses: {
        200: z.array(z.custom<typeof sales.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/sales',
      input: insertSaleSchema,
      responses: {
        201: z.custom<typeof sales.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/sales/:id',
      input: insertSaleSchema.partial(),
      responses: {
        200: z.custom<typeof sales.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/sales/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    // Bulk update for importing CSV data or quick edits
    bulkCreate: {
      method: 'POST' as const,
      path: '/api/sales/bulk',
      input: z.array(insertSaleSchema),
      responses: {
        201: z.array(z.custom<typeof sales.$inferSelect>()),
        400: errorSchemas.validation,
      },
    }
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type SaleInput = z.infer<typeof api.sales.create.input>;
export type SaleResponse = z.infer<typeof api.sales.create.responses[201]>;
