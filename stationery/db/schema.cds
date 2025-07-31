namespace my.stationery;
 
entity StationeryHeader {
  key ID           : UUID;
      Title        : String(100);
      CreatedAt    : Timestamp @cds.on.insert : $now;
      TotalAmount  : Decimal(10,2); // to be calculated
      GstAmount    : Decimal(10,2);
      BoostApplicable: Boolean;
  Items : Composition of many StationeryItem on Items.header = $self;
}
 
entity StationeryItem {
  key ID        : UUID;
      Description : String(200);
      Quantity    : Integer;
      Amount      : Decimal(10,2);
  header   : Association to StationeryHeader;
}