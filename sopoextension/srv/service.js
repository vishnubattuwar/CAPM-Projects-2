const cds = require('@sap/cds');
require('dotenv').config();
const { executeHttpRequest } = require('@sap-cloud-sdk/http-client');

module.exports = cds.service.impl(async function () {
  const { SalesOrder, PurchaseOrder, DocumentHeader, DocumentItem, OrderValueHelp } = this.entities;

  // -------- Destinations --------
  const soDestination = { url: process.env.SO_API_URL, headers: { APIKey: process.env.SO_API_KEY } };
  const poDestination = { url: process.env.PO_API_URL, headers: { APIKey: process.env.PO_API_KEY } };

  // -------- Helpers --------
  const listPayload  = (res) => res?.data?.value ?? res?.data?.d?.results ?? [];
  const firstOrNull  = (arr) => (Array.isArray(arr) && arr.length ? arr[0] : null);
  const soGet        = (url) => executeHttpRequest(soDestination, { method: 'GET', url, headers: { Accept: 'application/json' }});
  const poGet        = (url) => executeHttpRequest(poDestination, { method: 'GET', url, headers: { Accept: 'application/json' }});

  const normalizeDate = (val) => {
    if (!val) return null;
    const m = String(val).match(/\/Date\((\d+)\)\//);
    if (m) return new Date(Number(m[1])).toISOString().slice(0,10);
    return String(val).slice(0,10);
  };

  // Extract "Prop eq 'X'" from $filter (used for value-help)
  const getEqFilter = (req, prop) => {
    const where = req.query?.SELECT?.where;
    if (!Array.isArray(where)) return null;
    for (let i = 0; i < where.length - 2; i++) {
      const a = where[i], op = where[i+1], b = where[i+2];
      if (a?.ref?.[0] === prop && (op === '=' || op === '==') && typeof b?.val !== 'undefined') return b.val;
    }
    return null;
  };

  // ---------------- External passthroughs (unchanged) ----------------
  this.on('READ', SalesOrder, async () => {
    const res = await soGet(`/A_SalesOrder?$expand=to_Item&$top=10`);
    const data = listPayload(res);
    return data.map(order => ({
      SalesOrder: order.SalesOrder,
      SalesOrganization: order.SalesOrganization,
      SalesOrderType: order.SalesOrderType,
      SoldToParty: order.SoldToParty,
      PaymentMethod: order.PaymentMethod,
      to_Items: order.to_Item?.results?.map(item => ({
        SalesOrder: item.SalesOrder,
        SalesOrderItem: item.SalesOrderItem,
        Product: item.Material,
        Quantity: item.RequestedQuantity,
        NetAmount: item.NetAmount,
        PricingDate: item.PricingDate
      })) ?? []
    }));
  });

  this.on('READ', PurchaseOrder, async () => {
    const res = await poGet(`/A_PurchaseOrder?$expand=to_PurchaseOrderItem&$top=10`);
    const data = listPayload(res);
    return data.map(po => ({
      PurchaseOrder: po.PurchaseOrder,
      CompanyCode: po.CompanyCode,
      PurchasingGroup: po.PurchasingGroup,
      PurchasingOrganization: po.PurchasingOrganization,
      Supplier: po.Supplier,
      DocumentCurrency: po.DocumentCurrency,
      to_PurchaseOrderItems: po.to_PurchaseOrderItem?.results?.map(item => ({
        PurchaseOrder: item.PurchaseOrder,
        PurchaseOrderItem: item.PurchaseOrderItem,
        Material: item.Material,
        OrderQuantity: item.OrderQuantity,
        NetPriceAmount: item.NetPriceAmount
      })) ?? []
    }));
  });

  // ---------------- Value Help (filtered by Source) ----------------
  this.on('READ', OrderValueHelp, async (req) => {
    try {
      const src = getEqFilter(req, 'Source'); // 'SO' | 'PO' | null
      const out = [];
      if (!src || src === 'SO') {
        const r = await soGet(`/A_SalesOrder?$select=SalesOrder,SoldToParty&$top=50`);
        out.push(...listPayload(r).map(x => ({
          ID: x.SalesOrder,
          Source: 'SO',
          Text: `SO ${x.SalesOrder}${x.SoldToParty ? ' ('+x.SoldToParty+')' : ''}`
        })));
      }
      if (!src || src === 'PO') {
        const r = await poGet(`/A_PurchaseOrder?$select=PurchaseOrder,Supplier&$top=50`);
        out.push(...listPayload(r).map(x => ({
          ID: x.PurchaseOrder,
          Source: 'PO',
          Text: `PO ${x.PurchaseOrder}${x.Supplier ? ' ('+x.Supplier+')' : ''}`
        })));
      }
      return out;
    } catch (e) {
      console.error('OrderValueHelp READ failed:', e.message);
      return [];
    }
  });

  // ---------------- Mirror header.Source into item.Source ----------------
  this.on('NEW', DocumentItem, async (req) => {
    const parent_ID = req.data?.parent_ID;
    if (!parent_ID) return {};
    const parent = await SELECT.one.from(DocumentHeader).columns('Source').where({ ID: parent_ID });
    return { Source: parent?.Source || null };
  });

  this.before('CREATE', DocumentItem, async (req) => {
    const { parent_ID } = req.data || {};
    if (parent_ID && !req.data.Source) {
      const parent = await SELECT.one.from(DocumentHeader).columns('Source').where({ ID: parent_ID });
      req.data.Source = parent?.Source || null;
    }
  });

  // ---------------- Robust single-item fetchers ----------------
  // Try to fetch a specific sales order *item* by header+item or by item id or by picking first line
  const fetchOneSOItem = async ({ order, item }) => {
    // prefer item-level query when item provided
    if (item) {
      const url = `/A_SalesOrderItem?$select=SalesOrder,SalesOrderItem,NetAmount,PricingDate,Material,RequestedQuantity&$filter=SalesOrder eq '${order}' and SalesOrderItem eq '${item}'&$top=1`;
      const res = await soGet(url);
      return firstOrNull(listPayload(res));
    }
    // try if caller passed item as entire ref (item id)
    if (!order && item) {
      const url = `/A_SalesOrderItem?$select=SalesOrder,SalesOrderItem,NetAmount,PricingDate,Material,RequestedQuantity&$filter=SalesOrderItem eq '${item}'&$top=1`;
      const res = await soGet(url);
      return firstOrNull(listPayload(res));
    }
    // fallback: fetch first item of the order
    if (order) {
      const url = `/A_SalesOrderItem?$select=SalesOrder,SalesOrderItem,NetAmount,PricingDate,Material,RequestedQuantity&$filter=SalesOrder eq '${order}'&$top=1`;
      const res = await soGet(url);
      return firstOrNull(listPayload(res));
    }
    return null;
  };

  const fetchOnePOItem = async ({ order, item }) => {
    if (item) {
      const url = `/A_PurchaseOrderItem?$select=PurchaseOrder,PurchaseOrderItem,OrderQuantity,DeliveryAddressCityName,Material,NetPriceAmount&$filter=PurchaseOrder eq '${order}' and PurchaseOrderItem eq '${item}'&$top=1`;
      const res = await poGet(url);
      return firstOrNull(listPayload(res));
    }
    if (!order && item) {
      const url = `/A_PurchaseOrderItem?$select=PurchaseOrder,PurchaseOrderItem,OrderQuantity,DeliveryAddressCityName,Material,NetPriceAmount&$filter=PurchaseOrderItem eq '${item}'&$top=1`;
      const res = await poGet(url);
      return firstOrNull(listPayload(res));
    }
    if (order) {
      const url = `/A_PurchaseOrderItem?$select=PurchaseOrder,PurchaseOrderItem,OrderQuantity,DeliveryAddressCityName,Material,NetPriceAmount&$filter=PurchaseOrder eq '${order}'&$top=1`;
      const res = await poGet(url);
      return firstOrNull(listPayload(res));
    }
    return null;
  };

  // ---------------- CORE: fill current row in draft (before handlers) ----------------
  // Handle both CREATE and UPDATE (PATCH) so FE value-help selection is covered.
  this.before(['CREATE','UPDATE'], DocumentItem, async (req) => {
    try {
      // debug
      console.log('AUTO-FILL handler invoked for DocumentItem. incoming payload:', JSON.stringify(req.data));

      const tx = cds.transaction(req);
      const { RefItem, parent_ID } = req.data || {};

      if (!RefItem) {
        // nothing to do
        return;
      }

      // Determine source: use req.data.Source or parent's Source or current record
      let src = req.data.Source;
      if (!src) {
        if (parent_ID) {
          const parent = await tx.run(SELECT.one.from(DocumentHeader).columns('Source').where({ ID: parent_ID }));
          src = parent?.Source;
        } else if (req.data.ID) {
          // trying to read existing row
          const existing = await tx.run(SELECT.one.from(DocumentItem).columns('Source','parent_ID').where({ ID: req.data.ID }));
          src = existing?.Source;
        }
      }

      if (!src) {
        console.warn('AUTO-FILL: Source not found for DocumentItem; cannot auto-fill.');
        return; // optional: req.error(400, 'Select Source (SO/PO) in header first.');
      }

      // Interpret RefItem: may be "ORDER|ITEM" or just a number/string
      let order = null, item = null;
      if (String(RefItem).includes('|')) {
        [order, item] = String(RefItem).split('|').map(s => s.trim());
      } else {
        // we don't know; try both strategies later
        order = RefItem;
        item = null;
      }

      console.log(`AUTO-FILL: resolved src=${src}, order='${order}', item='${item}'`);

      if (src === 'SO') {
        // try fetch sales order item
        const row = await fetchOneSOItem({ order, item });
        if (!row) {
          console.warn(`AUTO-FILL: No SO item found for order='${order}', item='${item}'`);
          return;
        }
        // map to our local fields
        req.data.NetAmount   = row.NetAmount ?? null;
        req.data.PricingDate = normalizeDate(row.PricingDate);
        // clear PO-only fields
        req.data.OrderQuantity = null;
        req.data.DeliveryAddressCity = null;

        // optional: fill product/other props if defined in schema
        if (row.Material) req.data.Product = row.Material;
        if (row.RequestedQuantity) req.data.Quantity = row.RequestedQuantity;
        console.log('AUTO-FILL: filled from SO item =>', { NetAmount: req.data.NetAmount, PricingDate: req.data.PricingDate });
        return;
      }

      if (src === 'PO') {
        const row = await fetchOnePOItem({ order, item });
        if (!row) {
          console.warn(`AUTO-FILL: No PO item found for order='${order}', item='${item}'`);
          return;
        }
        // map to our local fields
        req.data.OrderQuantity = row.OrderQuantity ?? null;
        req.data.DeliveryAddressCity = row.DeliveryAddressCityName ?? null;
        // clear SO-only
        req.data.NetAmount = null;
        req.data.PricingDate = null;

        if (row.Material) req.data.Product = row.Material;
        if (row.NetPriceAmount) req.data.NetAmount = row.NetPriceAmount; // if you want price for PO
        console.log('AUTO-FILL: filled from PO item =>', { OrderQuantity: req.data.OrderQuantity, DeliveryAddressCity: req.data.DeliveryAddressCity });
        return;
      }

      // fallback: unsupported source
      console.warn(`AUTO-FILL: unsupported Source='${src}'`);
    } catch (err) {
      console.error('AUTO-FILL error:', err);
      // don't block UI; but you can surface error if desired:
      // req.error(500, `Auto-fill failed: ${err.message}`);
    }
  });

  // ---------------- Keep child rows consistent when header Source flips ----------------
  this.before('UPDATE', DocumentHeader, async (req) => {
    if (!('Source' in req.data)) return;
    const { ID, Source } = req.data;
    if (!ID || !Source) return;
    if (Source === 'SO') {
      await UPDATE(DocumentItem).set({ Source: 'SO', OrderQuantity: null, DeliveryAddressCity: null }).where({ parent_ID: ID });
    } else if (Source === 'PO') {
      await UPDATE(DocumentItem).set({ Source: 'PO', NetAmount: null, PricingDate: null }).where({ parent_ID: ID });
    }
  });

});