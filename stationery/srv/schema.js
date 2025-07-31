const cds = require('@sap/cds');
 
module.exports = cds.service.impl(async function () {
  const { StationeryHeader, StationeryItem } = this.entities;
 
  // 🔁 Recalculate TotalAmount and update BoostApplicable
  async function updateTotalAmount(headerID) {
    const items = await SELECT.from(StationeryItem).where({ header_ID: headerID });
    const total = items.reduce((sum, item) => sum + Number(item.Amount || 0), 0);
 
    // Set BoostApplicable = false if TotalAmount > 0 (button visible)
    const boostFlag = total <= 0; // true = hide, false = show
 
    await UPDATE(StationeryHeader).set({
      TotalAmount: total,
      BoostApplicable: boostFlag
    }).where({ ID: headerID });
  }
 
  // 🔄 Update total after CREATE/UPDATE
  this.after(['CREATE', 'UPDATE'], StationeryItem, async (item) => {
    if (item?.header_ID) await updateTotalAmount(item.header_ID);
  });
 
  // 🗑 Update total after DELETE
  this.on('DELETE', StationeryItem, async (req) => {
    const { ID } = req.data;
    const item = await SELECT.one.from(StationeryItem).where({ ID });
    if (item?.header_ID) {
      await DELETE.from(StationeryItem).where({ ID });
      await updateTotalAmount(item.header_ID);
    }
  });
 
  // ✅ BEFORE READ: Always ensure BoostApplicable is updated
  this.before('READ', StationeryHeader, async () => {
    const headers = await SELECT.from(StationeryHeader);
    let boostFlag;
    for (const header of headers) {
      const items = await SELECT.from(StationeryItem).where({ header_ID: header.ID });
      const total = items.reduce((sum, item) => sum + Number(item.Amount || 0), 0);
      if (total <= 0) {
        boostFlag = true;
      } else {
        boostFlag = false;
      }
      // const boostFlag = total <= 0; // true = hide, false = show
      await UPDATE(StationeryHeader).set({
        BoostApplicable: boostFlag,
        TotalAmount: total
      }).where({ ID: header.ID });
    }
  });
 
  // 🔍 Reflect total in response (optional but keeps UI updated)
  this.after('READ', StationeryHeader, async (data) => {
    const headers = Array.isArray(data) ? data : [data];
    for (const header of headers) {
      const items = await SELECT.from(StationeryItem).where({ header_ID: header.ID });
      const total = items.reduce((sum, item) => sum + Number(item.Amount || 0), 0);
      header.TotalAmount = total;
      header.BoostApplicable = total <= 0;
    }
  });
 
  // 🚀 Boost Action — GST applied if TotalAmount > 0
  this.on('boost', StationeryHeader, async (req) => {
    const { ID } = req.params[0];
    if (!ID) return req.error(400, 'ID is required');
 
    const header = await SELECT.one.from(StationeryHeader).where({ ID });
    if (!header) return req.error(404, 'Header not found');
 
    const total = parseFloat(header.TotalAmount || 0);
    if (total <= 0) return req.error(400, 'Cannot boost. TotalAmount must be greater than 0');
 
    await UPDATE(StationeryHeader).set({
      GstAmount: 10 // static GST
    }).where({ ID });
 
    return req.query;
  });
});