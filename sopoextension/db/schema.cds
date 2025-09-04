using { SO.A_SalesOrder as so, SO.A_SalesOrderItem as soi } from '../srv/external/SO';
using { PO.A_PurchaseOrder as po, PO.A_PurchaseOrderItem as poi } from '../srv/external/PO';
using { Attachments } from '@cap-js/attachments';

namespace s4hext.db;

// ---------------- External Projections ----------------
entity SalesOrder as projection on so {
  key SalesOrder,
  SalesOrganization,
  SalesOrderType,
  SoldToParty,
  OverallDeliveryStatus,
  PaymentMethod,
  to_Items: Composition of many SalesOrderItem on to_Items.SalesOrder = SalesOrder
};

entity SalesOrderItem as projection on soi {
  key SalesOrder,
  key SalesOrderItem,
  NetAmount,
  PricingDate
};

entity PurchaseOrder as projection on po {
  key PurchaseOrder,
  PurchasingOrganization,
  PurchasingGroup,
  Supplier,
  DocumentCurrency,
  to_Items: Composition of many PurchaseOrderItem on to_Items.PurchaseOrder = PurchaseOrder
};

entity PurchaseOrderItem as projection on poi {
  key PurchaseOrder,
  key PurchaseOrderItem,
  OrderQuantity,
  DeliveryAddressCityName,
  DeliveryAddressDistrictName
};

// ---------------- Custom Header & Items ----------------
type SourceType : String(2) enum { SO = 'SO'; PO = 'PO'; }

entity DocumentHeader {
  key ID      : UUID;
      Title   : String(100);
      Source  : SourceType;                // enum => FE shows dropdown SO/PO
      attachments : Composition of many Attachments;
      Items   : Composition of many DocumentItem on Items.parent = $self;
}

entity DocumentItem {
  key ID       : UUID;
      parent   : Association to DocumentHeader;

      // Mirror of header.Source so F4 can filter properly
      Source   : SourceType;

      // String field + ValueList annotation for unified SO/PO value help
      RefItem  : String(20) @(
        Common.ValueList : {
          $Type          : 'Common.ValueListType',
          CollectionPath : 'OrderValueHelp',
          Parameters     : [
            // User picks the ID -> write to local RefItem
            { $Type: 'Common.ValueListParameterInOut', LocalDataProperty: 'RefItem', ValueListProperty: 'ID' },
            // Filter the F4 list by local Source (SO / PO)
            { $Type: 'Common.ValueListParameterIn',     LocalDataProperty: 'Source', ValueListProperty: 'Source' },
            // Show extra text in dialog
            { $Type: 'Common.ValueListParameterDisplayOnly', ValueListProperty: 'Text' }
          ]
        }
      );

      // Fields to be auto-filled based on Source + RefItem
      NetAmount           : Decimal(15,2);
      PricingDate         : Date;
      OrderQuantity       : Decimal(15,2);
      DeliveryAddressCity : String(100);
}

// Virtual value help source (populated at runtime via srv handler)
entity OrderValueHelp {
  key ID     : String(20); // SO.SalesOrder or PO.PurchaseOrder
      Source : SourceType; // "SO" or "PO"
      Text   : String(100);
}