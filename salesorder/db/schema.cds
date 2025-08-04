using { SO.A_SalesOrder as ext, SO.A_SalesOrderItem as extl } from '../srv/external/SO';
 
namespace s4hext.db;
 
entity SalesOrder as projection on ext {
  key SalesOrder,
  SalesOrganization,
  SalesOrderType,
  TotalNetAmount,
  to_Items: Composition of many SalesOrderItem on to_Items.SalesOrder = SalesOrder
};
 
entity SalesOrderItem as projection on extl {
  key SalesOrder,
  key SalesOrderItem,
  PricingDate
};
 
entity Header {
  key ID               : UUID;
  SalesOrder           : String(20);
  SalesOrganization    : String(10); // auto-filled
  TotalNetAmount       : Decimal(15,2);
  afterDiscount        : Decimal(15,2);
  Items             : Composition of many Item on Items.header = $self;
}

entity Item {
  key ID               : UUID;
  header               : Association to Header;
  SalesOrderItem       : String(10);
  PricingDate          : Date;
  NetAmount            : Decimal(15,2);
  Material             : String(30);
  RequestedQuantity    : Decimal(13,3);
}