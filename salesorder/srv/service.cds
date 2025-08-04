using { s4hext.db as so } from '../db/schema';

service CatalogService {
  @odata.draft.enabled
  entity SalesOrder as projection on so.SalesOrder;
  @odata.draft.enabled
  entity Header as projection on so.Header
  actions {
    @Core.OperationAvailable: {
      $edmJson: { $Gt: [{ $Path: 'TotalNetAmount' }, 1000.00] }
    }
    action discount() returns Header;
  }
}
