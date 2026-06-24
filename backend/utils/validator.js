'use strict';

// Validates and normalizes incoming BFHL-like edge strings.
//
// Expected payload format (per challenge):
//   { data: ["A->B", "B->C", ...] }
//
// Output:
//   {
//     invalid_entries: string[],
//     duplicate_edges: string[],
//     edges: Array<{parent: string, child: string}>
//   }
//
// Notes:
// - Trims whitespace around node tokens and around the entire entry.
// - Multi-parent rule is enforced in graph.js (first parent wins).
// - duplicate_edges are reported for duplicate (parent, child) pairs in the input
//   after normalization.

function normalizeNodeToken(s) {
  return String(s).trim();
}

function parseEdgeEntry(entryRaw) {
  // Returns { valid: boolean, parent?:string, child?:string }
  if (typeof entryRaw !== 'string') return { valid: false };
  const entry = entryRaw.trim();
  // Must contain exactly one '->'
  const parts = entry.split('->');
  if (parts.length !== 2) return { valid: false };

  const parent = normalizeNodeToken(parts[0]);
  const child = normalizeNodeToken(parts[1]);

  if (!parent || !child) return { valid: false };

  // Per challenge spec: nodes must be single uppercase letters.
  const validFormat = /^[A-Z]$/;
  if (!validFormat.test(parent) || !validFormat.test(child)) {
    return { valid: false };
  }

  // Per challenge spec: self-loops are invalid.
  if (parent === child) return { valid: false };

  return { valid: true, parent, child };
}

function validateInput(body) {
  const data = body && Array.isArray(body.data) ? body.data : [];

  const invalid_entries = [];
  const edges = [];
  const duplicateEdgesSet = new Set();
  const reportedDuplicates = [];

  const seenEdgePairs = new Set();

  for (const raw of data) {
    const parsed = parseEdgeEntry(raw);
    if (!parsed.valid) {
      invalid_entries.push(raw);
      continue;
    }

    const { parent, child } = parsed;
    const key = `${parent}->${child}`;

    if (seenEdgePairs.has(key)) {
      // Report duplicates (keep the original normalized key form)
      if (!duplicateEdgesSet.has(key)) {
        duplicateEdgesSet.add(key);
        reportedDuplicates.push(key);
      }
      continue;
    }

    seenEdgePairs.add(key);
    edges.push({ parent, child });
  }

  return {
    invalid_entries,
    duplicate_edges: reportedDuplicates,
    edges,
  };
}

module.exports = {
  validateInput,
};
