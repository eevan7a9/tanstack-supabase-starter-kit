function sanitizeLogField(value: unknown) {
  if (typeof value !== 'string') return undefined;
  return value
    .replace(
      /(?:whsec_|[sr]k_(?:live|test)_|cs_(?:live|test)_)[\w*.-]+/g,
      '[redacted]',
    )
    .replace(/[\r\n]+/g, ' ')
    .slice(0, 500);
}

export function logBillingError(
  operation: string,
  error: unknown,
  context?: { eventId: string; eventType: string },
) {
  const details =
    error && typeof error === 'object'
      ? (error as Record<string, unknown>)
      : {};

  console.error('Billing operation failed', {
    operation,
    ...context,
    name: sanitizeLogField(details.name),
    message: sanitizeLogField(details.message),
    code: sanitizeLogField(details.code),
    requestId: sanitizeLogField(details.requestId),
  });
}

export async function withBillingErrorLogging<T>(
  operation: string,
  action: () => Promise<T>,
): Promise<T> {
  try {
    return await action();
  } catch (error) {
    logBillingError(operation, error);
    throw error;
  }
}
