// ./src/lib/adminRoute.ts
import { NextResponse } from 'next/server';
import { requireAdminUser } from './auth';
import { verifySameOrigin } from './rateLimit';

const MUTATING_METHODS = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);

export interface AdminRouteOptions {
  /** Override automatic same-origin enforcement (enabled by default for POST/PATCH/PUT/DELETE). */
  verifyOrigin?: boolean;
  /** User-facing Spanish error message on unhandled 500 errors. */
  errorMessage?: string;
  /** Optional extra fields merged into the 500 JSON payload (e.g. `{ sales: [] }`). */
  errorPayload?: Record<string, unknown>;
}

async function executeAdminRoute(
  req: Request,
  run: () => Promise<NextResponse> | NextResponse,
  options?: AdminRouteOptions
): Promise<NextResponse> {
  try {
    const shouldVerifyOrigin =
      options?.verifyOrigin ?? MUTATING_METHODS.has(req.method.toUpperCase());
    if (shouldVerifyOrigin) {
      const originError = verifySameOrigin(req);
      if (originError) return originError;
    }

    const authError = await requireAdminUser();
    if (authError) return authError;

    return await run();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        ...options?.errorPayload,
        message: options?.errorMessage ?? 'Ocurrió un error inesperado en el servidor.',
      },
      { status: 500 }
    );
  }
}

/**
 * Wraps a Next.js App Router admin handler with:
 * 1. Same-origin verification for mutating methods (POST/PATCH/PUT/DELETE)
 * 2. Admin session & role authorization (`requireAdminUser`)
 * 3. Safe JSON 500 error boundary
 */
export function withAdminRoute(
  handler: (req: Request) => Promise<NextResponse> | NextResponse,
  options?: AdminRouteOptions
): (req: Request) => Promise<NextResponse> {
  return (req: Request) => executeAdminRoute(req, () => handler(req), options);
}

/**
 * Same as `withAdminRoute` for dynamic route segments (`[id]`),
 * unwrapping `await context.params` before invoking `handler`.
 */
export function withAdminParamsRoute<TParams extends Record<string, string>>(
  handler: (req: Request, params: TParams) => Promise<NextResponse> | NextResponse,
  options?: AdminRouteOptions
): (req: Request, context: { params: Promise<TParams> }) => Promise<NextResponse> {
  return (req: Request, context: { params: Promise<TParams> }) =>
    executeAdminRoute(
      req,
      async () => {
        const params = await context.params;
        return handler(req, params);
      },
      options
    );
}
