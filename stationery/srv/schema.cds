using { my.stationery as db } from '../db/schema';
 
service StationeryService {
  @odata.draft.enabled
  entity StationeryHeader as projection on db.StationeryHeader
  actions{
    @Core.OperationAvailable : { $edmJson: { $Gt: [{ $Path: 'TotalAmount'}, 0.00]}}
     action boost() returns StationeryHeader ;
  }
  entity StationeryItem   as projection on db.StationeryItem;
}