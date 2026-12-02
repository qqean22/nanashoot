// GET: current selection, notes and comment. PUT: autosave a draft.
// Editing after a submission is allowed; it marks the selection as changed
// (status "draft" with submittedAt kept) until the client submits again.

const { hasRole, send, readJson, loadData, saveData, sanitizeSelection, publicState, handle } = require("./_lib");

function sameSelection(a, b) {
  return (
    JSON.stringify([...a.selected].sort()) === JSON.stringify([...b.selected].sort()) &&
    JSON.stringify(a.notes) === JSON.stringify(b.notes) &&
    a.comment === b.comment
  );
}

module.exports = (req, res) =>
  handle(res, async () => {
    const isClient = hasRole(req, "client");

    if (req.method === "GET") {
      if (!isClient && !hasRole(req, "admin")) return send(res, 401, { error: "Password required." });
      return send(res, 200, publicState(await loadData()));
    }

    if (req.method === "PUT" || req.method === "POST") {
      if (!isClient) return send(res, 401, { error: "Password required." });

      const data = await loadData();
      const selection = sanitizeSelection(await readJson(req));
      if (sameSelection(selection, data)) return send(res, 200, publicState(data));

      Object.assign(data, selection, { status: "draft", updatedAt: new Date().toISOString() });
      await saveData(data);
      return send(res, 200, publicState(data));
    }

    send(res, 405, { error: "Method not allowed." });
  });
