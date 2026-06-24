'use strict';

function buildNestedFromAdj(adjacencyList, root) {
  // Builds nested JSON starting at `root`.
  // Safe even if invoked accidentally on a cyclic component.
  const memo = new Map();

  function dfs(node, visiting) {
    if (memo.has(node)) return memo.get(node);
    if (visiting.has(node)) return {};

    visiting.add(node);

    const children = adjacencyList[node] || [];
    const obj = {};

    for (const child of children) {
      obj[child] = dfs(child, visiting);
    }

    visiting.delete(node);

    memo.set(node, obj);
    return obj;
  }

  return dfs(root, new Set());
}




function pickRootForComponent({ rootsFromGraph, nodesInComponent }) {
  // rootsFromGraph: nodes that never appear as child in that component (from graph.js)
  if (rootsFromGraph.length > 0) {
    return rootsFromGraph.sort().at(0);
  }
  // Pure cycle component: lexicographically smallest node.
  return [...nodesInComponent].sort().at(0);
}

function buildNestedTrees({ adjacencyList, roots, componentsWithCycles, components }) {
  // Determine component roots from `roots` list
  // roots passed from graph.js are global roots (never appear as child)
  const globalRootSet = new Set(roots || []);

  const hierarchies = [];

  for (const comp of components) {
    const componentNodes = [...comp];
    const rootsFromGraph = componentNodes.filter((n) => globalRootSet.has(n));

    // Choose root per cycle/acyclic rule. For cyclic: lexicographically smallest node.
    const { hasCycle } = componentsWithCycles.get(comp);
    const chosenRoot = pickRootForComponent({ rootsFromGraph, nodesInComponent: comp });
    if (hasCycle) {
      hierarchies.push({ root: chosenRoot, tree: {}, has_cycle: true });
      continue;
    }

    const childTree = buildNestedFromAdj(adjacencyList, chosenRoot);
    const hierarchy = { root: chosenRoot, tree: { [chosenRoot]: childTree } };
    // The has_cycle field should not be present for non-cyclic trees.

    // depth computed in hierarchyService where we do DFS/longest path.
    hierarchies.push(hierarchy);

  }

  return hierarchies;
}

module.exports = {
  buildNestedTrees,
};
