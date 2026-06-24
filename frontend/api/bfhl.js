// Simple Vercel Serverless function implementing /bfhl logic
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const body = req.body || {};

  // validator
  function parseEdgeEntry(entryRaw) {
    if (typeof entryRaw !== 'string') return { valid: false };
    const entry = entryRaw.trim();
    const parts = entry.split('->');
    if (parts.length !== 2) return { valid: false };
    const parent = parts[0].trim();
    const child = parts[1].trim();
    if (!parent || !child) return { valid: false };
    const validFormat = /^[A-Z]$/;
    if (!validFormat.test(parent) || !validFormat.test(child)) return { valid: false };
    if (parent === child) return { valid: false };
    return { valid: true, parent, child };
  }

  const data = Array.isArray(body.data) ? body.data : [];
  const invalid_entries = [];
  const edges = [];
  const duplicateEdgesSet = new Set();
  const reportedDuplicates = [];
  const seenEdgePairs = new Set();

  for (const raw of data) {
    const parsed = parseEdgeEntry(raw);
    if (!parsed.valid) { invalid_entries.push(raw); continue; }
    const { parent, child } = parsed;
    const key = `${parent}->${child}`;
    if (seenEdgePairs.has(key)) {
      if (!duplicateEdgesSet.has(key)) { duplicateEdgesSet.add(key); reportedDuplicates.push(key); }
      continue;
    }
    seenEdgePairs.add(key);
    edges.push({ parent, child });
  }

  // build graph with multi-parent first-win
  const adjacency = {};
  const parentMap = {};
  const allNodes = new Set();

  for (const e of edges) {
    const { parent, child } = e;
    allNodes.add(parent); allNodes.add(child);
    if (Object.prototype.hasOwnProperty.call(parentMap, child)) continue;
    parentMap[child] = parent;
    if (!adjacency[parent]) adjacency[parent] = [];
    adjacency[parent].push(child);
  }

  // compute undirected components
  const neighbors = new Map();
  for (const n of allNodes) neighbors.set(n, new Set());
  for (const [p, childs] of Object.entries(adjacency)) {
    for (const c of childs) { neighbors.get(p).add(c); neighbors.get(c).add(p); }
  }

  const visited = new Set();
  const components = [];
  for (const node of allNodes) {
    if (visited.has(node)) continue;
    const stack = [node]; visited.add(node); const comp = new Set();
    while (stack.length) {
      const cur = stack.pop(); comp.add(cur);
      for (const nb of neighbors.get(cur) || []) if (!visited.has(nb)) { visited.add(nb); stack.push(nb); }
    }
    components.push(comp);
  }

  // detect directed cycle in component
  function detectCycle(component) {
    const color = new Map(); for (const n of component) color.set(n, 0);
    function dfs(u) { color.set(u,1); const childs = adjacency[u]||[]; for (const v of childs) { if (!component.has(v)) continue; const c = color.get(v)??0; if (c===1) return true; if (c===0 && dfs(v)) return true; } color.set(u,2); return false; }
    for (const n of component) if (color.get(n)===0) if (dfs(n)) return true; return false;
  }

  // pick root
  function pickRoot(comp) {
    const nodes = [...comp].sort();
    // roots are nodes not in parentMap
    const rootsFromGraph = nodes.filter(n=>!Object.prototype.hasOwnProperty.call(parentMap,n));
    if (rootsFromGraph.length>0) return rootsFromGraph.sort()[0];
    return nodes[0];
  }

  // build nested tree from adjacency
  function buildNested(root) {
    const memo = new Map();
    function dfs(n,visiting){ if (memo.has(n)) return memo.get(n); if (visiting.has(n)) return {}; visiting.add(n); const obj = {}; for (const c of adjacency[n]||[]) obj[c]=dfs(c,visiting); visiting.delete(n); memo.set(n,obj); return obj; }
    return dfs(root,new Set());
  }

  const hierarchies = [];
  let totalCycles=0, totalTrees=0, bestDepth=-1, bestRoot='';

  for (const comp of components) {
    const hasCycle = detectCycle(comp);
    const root = pickRoot(comp);
    if (hasCycle) { hierarchies.push({ root, tree: {}, has_cycle: true }); totalCycles++; continue; }
    const tree = buildNested(root);
    // compute depth
    function depthOf(u){ const childs = adjacency[u]||[]; if (childs.length===0) return 1; let best=0; for (const v of childs) best = Math.max(best, depthOf(v)); return 1+best; }
    const depth = depthOf(root);
    hierarchies.push({ root, tree: { [root]: tree }, depth });
    totalTrees++; if (depth>bestDepth || (depth===bestDepth && root<bestRoot)) { bestDepth=depth; bestRoot=root; }
  }

  const summary = { total_trees: totalTrees, total_cycles: totalCycles, largest_tree_root: bestRoot||'' };

  return res.status(200).json({
    user_id: 'akhilhanda_04062005',
    email_id: 'akhil1598.be23@chitkara.edu.in',
    college_roll_number: '2310991598',
    hierarchies,
    invalid_entries,
    duplicate_edges: reportedDuplicates,
    summary
  });
}
