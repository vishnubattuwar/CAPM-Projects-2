const cds = require('@sap/cds');
require('dotenv').config();
const { executeHttpRequest } = require('@sap-cloud-sdk/http-client');

module.exports = cds.service.impl(async function (srv) {
  const destination = {
    url: process.env.API_URL,
    headers: {
      apikey: process.env.API_KEY
    }
  };

  // 🔁 READ handler for external SalesOrder
  srv.on('READ', 'SalesOrder', async (req) => {
    try {
      const res = await executeHttpRequest(destination, {
        method: 'GET',
        url: `/A_SalesOrder?$expand=to_Item&$top=10`,
        headers: { 'Accept': 'application/json' }
      });

      const data = res.data.d?.results || [];

      return data.map(order => ({
        SalesOrder: order.SalesOrder,
        SalesOrganization: order.SalesOrganization,
        SalesOrderType: order.SalesOrderType,
        TotalNetAmount: order.TotalNetAmount,
        to_Items: order.to_Item?.results.map(item => ({
          SalesOrder: item.SalesOrder,
          SalesOrderItem: item.SalesOrderItem,
          Product: item.Material,
          Quantity: item.RequestedQuantity
        })) || []
      }));
    } catch (error) {
      console.error('❌ Error while fetching SalesOrder data:', error.message);
      return [];
    }
  });

  // 🧠 Before CREATE of Header → fill fields + pull items
  srv.before('CREATE', 'Header', async (req) => {
    const { SalesOrder } = req.data;
    if (!SalesOrder) return;

    try {
      // 🔹 Fetch Header info
      const headerRes = await executeHttpRequest(destination, {
        method: 'GET',
        url: `/A_SalesOrder?$filter=SalesOrder eq '${SalesOrder}'&$select=SalesOrganization,TotalNetAmount`,
        headers: { 'Accept': 'application/json' }
      });

      const order = headerRes.data.d?.results?.[0];
      if (order) {
        req.data.SalesOrganization = order.SalesOrganization;

        // Only set TotalNetAmount if not already entered by user
        if (req.data.TotalNetAmount == null) {
          req.data.TotalNetAmount = parseFloat(order.TotalNetAmount);
        }
      }

      // 🔹 Fetch Items
      const itemRes = await executeHttpRequest(destination, {
        method: 'GET',
        url: `/A_SalesOrderItem?$filter=SalesOrder eq '${SalesOrder}'&$select=SalesOrderItem,PricingDate,NetAmount,Material,RequestedQuantity`,
        headers: { 'Accept': 'application/json' }
      });

      const items = itemRes.data.d?.results || [];

      function parseODataDate(odataDateStr) {
        const match = /\/Date\((\d+)\)\//.exec(odataDateStr);
        if (match) {
          const date = new Date(parseInt(match[1], 10));
          return date.toISOString().split('T')[0]; // returns YYYY-MM-DD
        }
        return null;
      }

      // Attach items to req.data.Items
      req.data.Items = items.map(item => ({
        ID: cds.utils.uuid(),
        SalesOrderItem: item.SalesOrderItem,
        PricingDate: parseODataDate(item.PricingDate),
        NetAmount: item.NetAmount,
        Material: item.Material,
        RequestedQuantity: item.RequestedQuantity
      }));

    } catch (err) {
      console.error('❌ Error during Header create:', err.message);
    }
  });

  // ⚡ Discount Action
  srv.on('discount', 'Header', async (req) => {
    // Try to fetch ID from multiple fallback locations
    const ID = req.data?.ID || req.params?.[0]?.ID;
    if (!ID) return req.error(400, 'Header ID is required');
  
    const tx = cds.transaction(req);
    const header = await tx.run(SELECT.one.from('s4hext.db.Header').where({ ID }));
    if (!header) return req.error(404, `Header with ID ${ID} not found`);
  
    const amount = parseFloat(header.TotalNetAmount);
    if (isNaN(amount) || amount <= 0) {
      return req.error(400, 'TotalNetAmount must be greater than 0 to apply discount');
    }
  
    const discount = (amount * 0.1).toFixed(2);
    const afterDiscount = (amount - discount).toFixed(2);
  
    await tx.run(UPDATE('s4hext.db.Header')
      .set({ afterDiscount })
      .where({ ID })
    );
  
    return { ...header, afterDiscount };
  });
});