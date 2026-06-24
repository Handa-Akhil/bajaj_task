# TODO

## Completed
- [x] Backend folder structure created (controllers, routes, services, utils) + basic server/routes/controller.
- [x] Backend scripts updated (`start`, `dev`).
- [x] Graph construction implemented in `backend/utils/graph.js`.

## Remaining (challenge backend)
- [ ] Implement `backend/utils/validator.js`
  - [ ] Parse `data` entries as edges `parent->child`
  - [ ] Trim whitespace
  - [ ] Collect `invalid_entries`
  - [ ] Collect `duplicate_edges`
  - [ ] Output normalized edges for graph building
- [ ] Implement `backend/utils/treeBuilder.js`
  - [ ] Build nested JSON trees from adjacency list
  - [ ] Support multiple independent components
  - [ ] Root selection rules (roots from graph; pure cycle: lexicographically smallest)
- [ ] Implement `backend/services/hierarchyService.js`
  - [ ] Integrate validator + graph build
  - [ ] Detect cycles per connected component using DFS
  - [ ] Build trees for acyclic components
  - [ ] If component has cycle: return `{ root, tree:{}, has_cycle:true }` without depth
  - [ ] Compute depth for acyclic trees: nodes on longest root-to-leaf path
  - [ ] Generate summary: total_trees, total_cycles, largest_tree_root with tie-break
- [ ] Implement `backend/controllers/bfhlController.js`
  - [ ] Return exact response shape required by spec
  - [ ] Include user_id/email/roll_number from user
- [ ] Run server and do manual API checks with sample payloads

