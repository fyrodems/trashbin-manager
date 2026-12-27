import type { ErrorRequestHandler } from 'express'

/** Allowlisted parser errors only; never return a parser's body or stack. */
export const httpErrorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error)
  const clientErrors: Record<string, { status: number; message: string }> = {
    'entity.parse.failed': { status: 400, message: 'Invalid JSON body' },
    'entity.too.large': { status: 413, message: 'Request body too large' },
    'encoding.unsupported': { status: 415, message: 'Unsupported encoding' },
    'charset.unsupported': { status: 415, message: 'Unsupported charset' },
    'request.size.invalid': { status: 400, message: 'Invalid request body' },
    'request.aborted': { status: 400, message: 'Request aborted' },
  }
  const known = typeof error?.type === 'string' && Object.prototype.hasOwnProperty.call(clientErrors, error.type)
    ? clientErrors[error.type]
    : undefined
  const { status, message } = known ?? { status: 500, message: 'Internal server error' }
  res.status(status).json({ errors: [{ message }] })
}
