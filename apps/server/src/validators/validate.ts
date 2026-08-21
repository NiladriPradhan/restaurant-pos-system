import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { ZodSchema } from 'zod';

export function validate(schema: ZodSchema): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      }));

      next({ statusCode: 422, message: 'Validation failed.', errors });
      return;
    }

    req.body = result.data;
    next();
  };
}
