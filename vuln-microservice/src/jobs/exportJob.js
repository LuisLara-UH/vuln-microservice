const { buildExport } = require("../services/exportService");
const { updateBalance } = require("../services/balanceService");

function startExportJob() {
  setInterval(async () => {
    try {
      await Promise.all([
        buildExport("u1", true),
        updateBalance("u1", 5),
        updateBalance("u1", -2)
      ]);
    } catch (err) {
      console.error("Export job error:", err.message);
    }
  }, 15000);
}

module.exports = {
  startExportJob
};
