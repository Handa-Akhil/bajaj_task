// Builds a directed graph representation from an array of edges.
//
// Input edge format:
//   { parent: "A", child: "B" }
//
// Multi-parent rule:
//   If a child already has a parent, ignore any later parent assignments.
//   - Preserve the first parent only.
//   - Do not report ignored edges.
//
// No cycle detection / no tree building is performed here.

'use strict';

function initGraphState() {
  return {
    adjacencyList: {}, // { [parent]: Set(children) }
    parentMap: {}, // { [child]: parent }
    allNodes: new Set(),
  };
}

function addNode(allNodes, node) {
  allNodes.add(node);
}

function ensureAdjacencySet(adjacencyList, parent) {
  if (!adjacencyList[parent]) adjacencyList[parent] = new Set();
}

function hasAssignedParent(parentMap, child) {
  return Object.prototype.hasOwnProperty.call(parentMap, child);
}

function addEdgeWithMultiParentRule(state, edge) {
  const { adjacencyList, parentMap, allNodes } = state;
  const { parent, child } = edge;

  addNode(allNodes, parent);
  addNode(allNodes, child);

  // Multi-parent rule: preserve the first parent only.
  if (hasAssignedParent(parentMap, child)) {
    // Ignore this edge entirely (do not update adjacencyList either).
    return;
  }

  parentMap[child] = parent;

  ensureAdjacencySet(adjacencyList, parent);
  adjacencyList[parent].add(child);
}

function buildAdjacencyListObject(adjacencyList) {
  const out = {};
  for (const parent of Object.keys(adjacencyList)) {
    out[parent] = Array.from(adjacencyList[parent]);
  }
  return out;
}

function identifyRoots(parentMap, allNodes) {
  // Root: any node that never appears as a child.
  const children = new Set(Object.keys(parentMap));

  const roots = [];
  for (const node of allNodes) {
    if (!children.has(node)) roots.push(node);
  }

  return roots;
}

function buildGraph(edges) {
  const state = initGraphState();

  for (const edge of edges) {
    addEdgeWithMultiParentRule(state, edge);
  }

  const adjacencyList = buildAdjacencyListObject(state.adjacencyList);
  const parentMap = state.parentMap;
  const allNodes = state.allNodes;
  const roots = identifyRoots(parentMap, allNodes);

  return {
    adjacencyList,
    parentMap,
    allNodes,
    roots,
  };
}

module.exports = {
  buildGraph,
  // exported for easier unit testing/reuse (still modular helpers)
  initGraphState,
  addEdgeWithMultiParentRule,
  identifyRoots,
};

