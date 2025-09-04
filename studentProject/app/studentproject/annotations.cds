using StudentService as service from '../../srv/service';
annotate service.Students with @(
    UI.FieldGroup #GeneratedGroup : {
        $Type : 'UI.FieldGroupType',
        Data : [
            {
                $Type : 'UI.DataField',
                Label : 'studentId',
                Value : studentId,
            },
            {
                $Type : 'UI.DataField',
                Label : 'firstName',
                Value : firstName,
            },
            {
                $Type : 'UI.DataField',
                Label : 'lastName',
                Value : lastName,
            },
            {
                $Type : 'UI.DataField',
                Label : 'dob',
                Value : dob,
            },
            {
                $Type : 'UI.DataField',
                Label : 'academicYear',
                Value : academicYear,
            },
            {
                $Type : 'UI.DataField',
                Label : 'tuitionFee',
                Value : tuitionFee,
            },
            {
                $Type : 'UI.DataField',
                Label : 'accommodationFee',
                Value : accommodationFee,
            },
            {
                $Type : 'UI.DataField',
                Label : 'cohortCode',
                Value : cohortCode,
            },
            {
                $Type : 'UI.DataField',
                Label : 'residenceCode',
                Value : residenceCode,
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
            Target : 'stages/@UI.LineItem#ItemDetails',
        },
    ],
    UI.LineItem : [
        {
            $Type : 'UI.DataField',
            Label : 'studentId',
            Value : studentId,
        },
        {
            $Type : 'UI.DataField',
            Label : 'firstName',
            Value : firstName,
        },
        {
            $Type : 'UI.DataField',
            Label : 'lastName',
            Value : lastName,
        },
        {
            $Type : 'UI.DataField',
            Label : 'dob',
            Value : dob,
        },
        {
            $Type : 'UI.DataField',
            Label : 'academicYear',
            Value : academicYear,
        },
        {
            $Type : 'UI.DataField',
            Value : accommodationFee,
            Label : 'accommodationFee',
        },
        {
            $Type : 'UI.DataField',
            Value : cohortCode,
            Label : 'cohortCode',
        },
        {
            $Type : 'UI.DataField',
            Value : tuitionFee,
            Label : 'tuitionFee',
        },
        {
            $Type : 'UI.DataField',
            Value : residenceCode,
            Label : 'residenceCode',
        },
        {
            $Type : 'UI.DataFieldForAction',
            Action : 'StudentService.EntityContainer/validateTuitionStudent',
            Label : 'validateTuitionStudent',
        },
    ],
);

annotate service.FeeStage with @(
    UI.LineItem #ItemDetails : [
        {
            $Type : 'UI.DataField',
            Value : ID,
            Label : 'ID',
        },
        {
            $Type : 'UI.DataField',
            Value : studentId,
            Label : 'studentId',
        },
        {
            $Type : 'UI.DataField',
            Value : planId,
            Label : 'planId',
        },
        {
            $Type : 'UI.DataField',
            Value : planType,
            Label : 'planType',
        },
        {
            $Type : 'UI.DataField',
            Value : createdAt,
            Label : 'createdAt',
        },
        {
            $Type : 'UI.DataField',
            Value : accountNumber,
            Label : 'accountNumber',
        },
        {
            $Type : 'UI.DataField',
            Value : sortCode,
            Label : 'sortCode',
        },
        {
            $Type : 'UI.DataFieldForAction',
            Action : 'StudentService.EntityContainer/chooseTuitionPlan',
            Label : 'chooseTuitionPlan',
        },
        {
            $Type : 'UI.DataFieldForAction',
            Action : 'StudentService.EntityContainer/updateDirectDebit',
            Label : 'updateDirectDebit',
        },
    ]
);

