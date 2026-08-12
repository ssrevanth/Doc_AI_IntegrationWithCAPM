namespace invoice;

using { cuid, managed } from '@sap/cds/common';
entity Invoices : cuid, managed {
    invoiceNumber   : String(50);
    invoiceDate     : Date;
    vendorName      : String(200);
    vendorAddress   : String(500);
    customerName    : String(200);
    customerAddress : String(500);
    purchaseOrder   : String(50);
    currency        : String(10);
    totalAmount     : Decimal(15, 2);
    taxAmount       : Decimal(15, 2);
    netAmount       : Decimal(15, 2);
    dueDate         : Date;
    paymentTerms    : String(100);
    status          : String(20) default 'EXTRACTED'; // EXTRACTED, FAILED
    rawResponse     : LargeString; // optional: store full DocAI JSON for debugging
    items           : Composition of many InvoiceItems
                          on items.invoice = $self;
    fileName        : String(255);
}

entity InvoiceItems : cuid {
    invoice     : Association to Invoices;
    description : String(500);
    quantity    : Decimal(13, 3);
    unitPrice   : Decimal(15, 2);
    amount      : Decimal(15, 2);
}

entity EducationDocuments : cuid, managed {
    educationLevel  : String(100);
    institutionName : String(255);
    specialization  : String(255);
    marks           : String(50);
    passedOutYear   : Integer;
    status          : String(20) default 'EXTRACTED';
    fileName        : String(255);
    rawResponse     : LargeString;
}