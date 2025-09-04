using CatalogService as service from '../../srv/service';
using from '../../db/schema';

annotate service.Header with @(
    UI.FieldGroup #GeneratedGroup : {
        $Type : 'UI.FieldGroupType',
        Data : [
            {
                $Type : 'UI.DataField',
                Label : 'SalesOrder',
                Value : SalesOrder,
            },
            {
                $Type : 'UI.DataField',
                Label : 'SalesOrganization',
                Value : SalesOrganization,
            },
            {
                $Type : 'UI.DataField',
                Label : 'TotalNetAmount',
                Value : TotalNetAmount,
            },
        ],
    },
    UI.Facets : [
        {
            $Type : 'UI.ReferenceFacet',
            ID : 'GeneratedFacet1',
            Label : 'General Information',
            Target : '@UI.FieldGroup#GeneratedGroup',
        },
        {
            $Type : 'UI.ReferenceFacet',
            Label : 'Item Details',
            ID : 'ItemDetails',
            Target : 'Items/@UI.LineItem#ItemDetails',
        },
    ],
    UI.LineItem : [
        {
            $Type : 'UI.DataField',
            Label : 'SalesOrder',
            Value : SalesOrder,
        },
        {
            $Type : 'UI.DataField',
            Label : 'SalesOrganization',
            Value : SalesOrganization,
        },
        {
            $Type : 'UI.DataField',
            Label : 'TotalNetAmount',
            Value : TotalNetAmount,
        },
        {
            $Type : 'UI.DataField',
            Label : 'afterDiscount',
            Value : afterDiscount,
        },
        {
            $Type : 'UI.DataFieldForAction',
            Action : 'CatalogService.discount',
            Label : 'Discount',
        },
    ],
    UI.HeaderInfo : {
        TypeName : '',
        TypeNamePlural : '',
    },
);

annotate service.Header with {
    SalesOrder @(
        Common.ValueList : {
            $Type : 'Common.ValueListType',
            CollectionPath : 'SalesOrder',
            Parameters : [
                {
                    $Type : 'Common.ValueListParameterInOut',
                    LocalDataProperty : SalesOrder,
                    ValueListProperty : 'SalesOrder',
                },
            ],
            Label : 'Sales Order',
        },
        Common.ValueListWithFixedValues : false,
)};

annotate service.Header with {
    SalesOrganization @Common.FieldControl : #ReadOnly
};

annotate service.Item with @(
    UI.LineItem #ItemDetails : [
        {
            $Type : 'UI.DataField',
            Value : ID,
            Label : 'ID',
        },
        {
            $Type : 'UI.DataField',
            Value : SalesOrderItem,
            Label : 'SalesOrderItem',
        },
        {
            $Type : 'UI.DataField',
            Value : PricingDate,
            Label : 'PricingDate',
        },
        {
            $Type : 'UI.DataField',
            Value : Material,
            Label : 'Material',
        },
        {
            $Type : 'UI.DataField',
            Value : RequestedQuantity,
            Label : 'RequestedQuantity',
        },
    ]
);

