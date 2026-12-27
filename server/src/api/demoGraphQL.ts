import type { Request, Response, NextFunction } from 'express'
import { Kind, parse, type FragmentDefinitionNode, type OperationDefinitionNode, type SelectionSetNode } from 'graphql'

const MAX_FIELDS = 500
const MAX_DEPTH = 20
const MAX_SELECTIONS = 1000
const MAX_ALIASES = 20

// Count fragment expansions as well as direct selections. Stop before doing
// further work on invalid recursive fragments or an expensive query.
function withinReadBudget(document: ReturnType<typeof parse>, root: SelectionSetNode) {
  const fragments = new Map<string, FragmentDefinitionNode>()
  for (const def of document.definitions) {
    if (def.kind === Kind.FRAGMENT_DEFINITION) fragments.set(def.name.value, def)
  }
  let fields = 0
  let selections = 0
  let aliases = 0

  const walk = (set: SelectionSetNode, depth: number, stack: ReadonlySet<string>): boolean => {
    if (depth > MAX_DEPTH) return false
    for (const selection of set.selections) {
      if (++selections > MAX_SELECTIONS) return false
      if (selection.kind === Kind.FIELD) {
        if (++fields > MAX_FIELDS || (selection.alias && ++aliases > MAX_ALIASES)) return false
        if (selection.selectionSet && !walk(selection.selectionSet, depth + 1, stack)) return false
      } else if (selection.kind === Kind.INLINE_FRAGMENT) {
        if (!walk(selection.selectionSet, depth, stack)) return false
      } else {
        const name = selection.name.value
        const fragment = fragments.get(name)
        if (!fragment || stack.has(name)) return false
        if (!walk(fragment.selectionSet, depth, new Set([...stack, name]))) return false
      }
    }
    return true
  }
  return walk(root, 1, new Set())
}

export function demoGraphQLGuard(req: Request, res: Response, next: NextFunction) {
  const invalid = () => res.status(400).json({ errors: [{ message: 'Invalid GraphQL request' }] })
  const readOnly = () => res.status(403).json({ errors: [{ message: 'Tryb demo: tylko odczyt danych.' }] })

  // Reject all batched/persisted requests, not only a selected mutation. A
  // single named read operation with variables and fragments remains valid.
  if (req.method !== 'POST') return readOnly()
  if (!req.is('application/json') || !req.body || Array.isArray(req.body) ||
      typeof req.body !== 'object' || typeof req.body.query !== 'string' ||
      (req.body.operationName != null && typeof req.body.operationName !== 'string') ||
      req.body.extensions?.persistedQuery != null) return invalid()

  try {
    const document = parse(req.body.query)
    const operations = document.definitions.filter((def): def is OperationDefinitionNode => def.kind === Kind.OPERATION_DEFINITION)
    if (operations.length !== 1 || operations[0].operation !== 'query') return readOnly()
    const operation = operations[0]
    if (req.body.operationName != null && operation.name?.value !== req.body.operationName) return invalid()
    if (!withinReadBudget(document, operation.selectionSet)) {
      return res.status(400).json({ errors: [{ message: 'GraphQL query exceeds demo complexity limits' }] })
    }
    return next()
  } catch {
    return invalid()
  }
}
