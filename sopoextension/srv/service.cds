using { s4hext.db as db } from '../db/schema';

service CatalogService {
  entity SalesOrder          as projection on db.SalesOrder;
  entity SalesOrderItem      as projection on db.SalesOrderItem;
  entity PurchaseOrder       as projection on db.PurchaseOrder;
  entity PurchaseOrderItem   as projection on db.PurchaseOrderItem;

  @odata.draft.enabled
  entity DocumentHeader      as projection on db.DocumentHeader;
  entity DocumentItem        as projection on db.DocumentItem;

  // Value help endpoint
  entity OrderValueHelp      as projection on db.OrderValueHelp;
}
