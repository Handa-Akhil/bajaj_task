'use strict';

const { validateInput } = require("../utils/validator");
const { buildGraph } = require("../utils/graph");
const { buildNestedTrees } = require("../utils/treeBuilder");

function getAllNodesFromGraph(graph) {
  return graph.allNodes;
}

function buildUndirectedNeighbors(adjacencyList, allNodes) {
  const neighbors = new Map();
  for (const n of allNodes) neighbors.set(n, new Set());

  for (const [parent, children] of Object.entries(adjacencyList)) {
    for (const child of children) {
      neighbors.get(parent).add(child);
      neighbors.get(child).add(parent);
    }
  }

  return neighbors;
}

function computeConnectedComponents(allNodes, adjacencyList) {
  // components for cycle detection: treat as undirected connectivity
  const neighbors = buildUndirectedNeighbors(adjacencyList, allNodes);

  const visited = new Set();
  const components = [];

  for (const node of allNodes) {
    if (visited.has(node)) continue;

    const stack = [node];
    visited.add(node);
    const comp = new Set();

    while (stack.length) {
      const cur = stack.pop();
      comp.add(cur);
      for (const nb of neighbors.get(cur) || []) {
        if (!visited.has(nb)) {
          visited.add(nb);
          stack.push(nb);
        }
      }
    }

    components.push(comp);
  }

  return components;
}

function detectCycleInComponent(componentNodes, adjacencyList) {
  // Directed DFS cycle detection.
  // Component nodes are considered; but edges are evaluated from adjacencyList.

  const color = new Map(); // 0=unvisited,1=visiting,2=done
  for (const n of componentNodes) color.set(n, 0);

  function dfs(u) {
    color.set(u, 1);
    const children = adjacencyList[u] || [];
    for (const v of children) {
      if (!componentNodes.has(v)) continue;
      const c = color.get(v) ?? 0;
      if (c === 1) return true; // back-edge
      if (c === 0 && dfs(v)) return true;
    }
    color.set(u, 2);
    return false;
  }

  for (const n of componentNodes) {
    if (color.get(n) === 0) {
      if (dfs(n)) return true;
    }
  }

  return false;
}

function computeDepthForRoot(root, adjacencyList) {
  // Depth = number of nodes on longest root-to-leaf path (count nodes).
  // Caller should only invoke this for acyclic components.

  const memo = new Map();
  const visiting = new Set();

  function dp(u) {
    if (memo.has(u)) return memo.get(u);
    if (visiting.has(u)) {
      // Safety: should never happen in an acyclic component, but prevents infinite recursion.
      return 1;
    }

    visiting.add(u);
    const children = adjacencyList[u] || [];
    if (children.length === 0) {
      memo.set(u, 1);
      visiting.delete(u);
      return 1;
    }

    let best = 0;
    for (const v of children) {
      best = Math.max(best, dp(v));
    }
    const depth = 1 + best;
    memo.set(u, depth);
    visiting.delete(u);
    return depth;
  }

  return dp(root);
}


function hierarchyService(reqBody) {
  const { invalid_entries, duplicate_edges, edges } = validateInput(reqBody || {});

  // Empty input => no trees/cycles.
  if (!edges || edges.length === 0) {
    return {
      hierarchies: [],
      invalid_entries,
      duplicate_edges,
      summary: {
        total_trees: 0,
        total_cycles: 0,
        largest_tree_root: "",
      },
    };
  }

  const graph = buildGraph(edges);

  const allNodes = getAllNodesFromGraph(graph);
  const components = computeConnectedComponents(allNodes, graph.adjacencyList);

  // detect cycles per component
  const componentsWithCycles = new Map();
  for (const comp of components) {
    const hasCycle = detectCycleInComponent(comp, graph.adjacencyList);
    componentsWithCycles.set(comp, { hasCycle });
  }

  // Build tree objects. For cyclic components, tree will be {}.
  const hierarchies = buildNestedTrees({
    adjacencyList: graph.adjacencyList,
    roots: graph.roots,
    componentsWithCycles,
    components,
  });

  // Compute depths ONLY for acyclic components
  let totalCycles = 0;
  let totalTrees = 0;

  let bestDepth = -1;
  let bestRoot = null;

  for (const h of hierarchies) {
    if (h.has_cycle) {
      totalCycles += 1;
      continue;
    }

    const depth = computeDepthForRoot(h.root, graph.adjacencyList);
    h.depth = depth;

    if (depth > bestDepth) {
      bestDepth = depth;
      bestRoot = h.root;
    } else if (depth === bestDepth) {
      if (bestRoot === null || String(h.root) < String(bestRoot)) bestRoot = h.root;
    }
    totalTrees += 1;
  }


  const summary = {
    total_trees: totalTrees,
    total_cycles: totalCycles,
    largest_tree_root: bestRoot ?? "",
  };

  return {
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary,
  };
}

module.exports = {
  hierarchyService,
};
