using StationeryService as service from '../../srv/schema';
annotate service.StationeryHeader with @(
    UI.FieldGroup #GeneratedGroup : {
        $Type : 'UI.FieldGroupType',
        Data : [
            {
                $Type : 'UI.DataField',
                Label : 'Title',
                Value : Title,
            },
            {
                $Type : 'UI.DataField',
                Label : 'CreatedAt',
                Value : CreatedAt,
            },
            {
                $Type : 'UI.DataField',
                Label : 'TotalAmount',
                Value : TotalAmount,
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
            Value : ID,
            Label : 'ID',
        },
        {
            $Type : 'UI.DataField',
            Label : 'Title',
            Value : Title,
        },
        {
            $Type : 'UI.DataField',
            Label : 'CreatedAt',
            Value : CreatedAt,
        },
        {
            $Type : 'UI.DataField',
            Label : 'TotalAmount',
            Value : TotalAmount,
        },
        {
            $Type : 'UI.DataField',
            Label : 'GstAmount',
            Value : GstAmount,
        },
        {
            $Type : 'UI.DataField',
            Label : 'BoostApplicable',
            Value : BoostApplicable,
        },
        {
            $Type : 'UI.DataFieldForAction',
            Action : 'StationeryService.boost',
            Label : 'Boost'
        },
    ],
);

annotate service.StationeryItem with @(
    UI.LineItem #ItemDetails : [
        {
            $Type : 'UI.DataField',
            Value : ID,
            Label : 'ID',
        },
        {
            $Type : 'UI.DataField',
            Value : Description,
            Label : 'Description',
        },
        {
            $Type : 'UI.DataField',
            Value : Quantity,
            Label : 'Quantity',
        },
        {
            $Type : 'UI.DataField',
            Value : Amount,
            Label : 'Amount',
        },
    ]
);

annotate service.StationeryHeader with {
    ID @(
        Common.ValueList : {
            $Type : 'Common.ValueListType',
            CollectionPath : 'StationeryHeader',
            Parameters : [
                {
                    $Type : 'Common.ValueListParameterInOut',
                    LocalDataProperty : ID,
                    ValueListProperty : 'ID',
                },
            ],
            Label : 'ID',
        },
        Common.ValueListWithFixedValues : true,
)};

annotate service.StationeryHeader with {
    TotalAmount @Common.FieldControl : #ReadOnly
};

