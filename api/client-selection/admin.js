// Photographer view: returns everything incl. submission history.

const { hasRole, send, loadData, handle } = require("./_lib");

module.exports = (req, res) =>
  handle(res, async () => {
    if (!hasRole(req, "admin")) return send(res, 401, { error: "Admin password required." });
    if (req.method !== "GET") return send(res, 405, { error: "Method not allowed." });
    send(res, 200, await loadData());
  });
