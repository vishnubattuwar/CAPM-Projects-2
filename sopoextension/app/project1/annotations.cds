using CatalogService as service from '../../srv/service';
annotate service.DocumentHeader with @(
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
                Label : 'Source',
                Value : Source,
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
            Label : 'Title',
            Value : Title,
        },
        {
            $Type : 'UI.DataField',
            Label : 'Source',
            Value : Source,
        },
    ],
);

annotate service.DocumentItem with @(
    UI.LineItem #ItemDetails : [
        {
            $Type : 'UI.DataField',
            Value : parent.Items.RefItem,
            Label : 'RefItem',
        },
        {
            $Type : 'UI.DataField',
            Value : parent.Items.NetAmount,
            Label : 'NetAmount',
        },
        {
            $Type : 'UI.DataField',
            Value : parent.Items.PricingDate,
            Label : 'PricingDate',
        },
        {
            $Type : 'UI.DataField',
            Value : parent.Items.DeliveryAddressCity,
            Label : 'DeliveryAddressCity',
        },
        {
            $Type : 'UI.DataField',
            Value : parent.Items.OrderQuantity,
            Label : 'OrderQuantity',
        },
    ]
);

annotate service.DocumentHeader with {
    Source @(
        Common.ValueList : {
            $Type : 'Common.ValueListType',
            CollectionPath : 'OrderValueHelp',
            Parameters : [
                {
                    $Type : 'Common.ValueListParameterInOut',
                    LocalDataProperty : Source,
                    ValueListProperty : 'Source',
                },
            ],
            Label : 'Source',
        },
        Common.ValueListWithFixedValues : true,
)};

annotate service.DocumentItem with {
    RefItem @(
        Common.ValueList : {
            $Type : 'Common.ValueListType',
            CollectionPath : 'OrderValueHelp',
            Parameters : [
                {
                    $Type : 'Common.ValueListParameterInOut',
                    LocalDataProperty : RefItem,
                    ValueListProperty : 'ID',
                },
                {
                    $Type : 'Common.ValueListParameterIn',
                    LocalDataProperty : Source,
                    ValueListProperty : 'Source',
                },
                {
                    $Type : 'Common.ValueListParameterDisplayOnly',
                    ValueListProperty : 'Text',
                },
            ],
            Label : 'Reference Id',
        },
        Common.ValueListWithFixedValues : true,
)};

annotate service.DocumentItem with {
    NetAmount @Common.FieldControl : #ReadOnly
};

annotate service.DocumentItem with {
    PricingDate @Common.FieldControl : #ReadOnly
};

annotate service.DocumentItem with {
    DeliveryAddressCity @Common.FieldControl : #ReadOnly
};

annotate service.DocumentItem with {
    OrderQuantity @Common.FieldControl : #ReadOnly
};

