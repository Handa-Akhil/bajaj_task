'use strict';

const { hierarchyService } = require("../services/hierarchyService");

const processHierarchy = (req, res) => {
  const result = hierarchyService(req.body);

  res.status(200).json({
    user_id: "akhilhanda_04062005",
    email_id: "akhil1598.be23@chitkara.edu.in",
    college_roll_number: "2310991598",
    hierarchies: result.hierarchies,
    invalid_entries: result.invalid_entries,
    duplicate_edges: result.duplicate_edges,
    summary: result.summary,
  });
};

module.exports = {
  processHierarchy,
};


