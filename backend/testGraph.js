const { buildGraph } = require("./utils/graph");

// Step 1: Base graph build test
const edges1 = [
  { parent: "A", child: "B" },
  { parent: "A", child: "C" },
  { parent: "B", child: "D" },
  { parent: "X", child: "Y" },
  { parent: "Y", child: "Z" },
];

const graph1 = buildGraph(edges1);
console.log("\n--- graph1 ---");
console.log({
  adjacencyList: graph1.adjacencyList,
  parentMap: graph1.parentMap,
  allNodes: [...graph1.allNodes].sort(),
  roots: [...graph1.roots].sort(),
});

// Step 2: Multi-parent rule test (hidden case)
const edges2 = [
  { parent: "A", child: "D" },
  { parent: "B", child: "D" }, // ignored
  { parent: "C", child: "E" },
];

const graph2 = buildGraph(edges2);
console.log("\n--- graph2 (multi-parent) ---");
console.log({
  adjacencyList: graph2.adjacencyList,
  parentMap: graph2.parentMap,
  allNodes: [...graph2.allNodes].sort(),
  roots: [...graph2.roots].sort(),
});

// Step 3: Multiple roots test
const edges3 = [
  { parent: "A", child: "B" },
  { parent: "C", child: "D" },
];

const graph3 = buildGraph(edges3);
console.log("\n--- graph3 (multiple roots) ---");
console.log({
  adjacencyList: graph3.adjacencyList,
  parentMap: graph3.parentMap,
  allNodes: [...graph3.allNodes].sort(),
  roots: [...graph3.roots].sort(),
});

// Step 4: Single tree test
const edges4 = [
  { parent: "A", child: "B" },
  { parent: "B", child: "C" },
];

const graph4 = buildGraph(edges4);
console.log("\n--- graph4 (single root) ---");
console.log({
  adjacencyList: graph4.adjacencyList,
  parentMap: graph4.parentMap,
  allNodes: [...graph4.allNodes].sort(),
  roots: [...graph4.roots].sort(),
});

