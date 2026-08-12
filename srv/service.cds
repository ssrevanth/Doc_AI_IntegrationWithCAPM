using {invoice as db} from '../db/schema';
type Document {
    ID            : UUID;
    documentType  : String;
    fileName      : String;
    status        : String;
}

service InvoiceService {

    entity Invoices     as projection on db.Invoices;
    entity InvoiceItems as projection on db.InvoiceItems;
    entity EducationDocuments as projection on db.EducationDocuments;
    
    action extractDocument(
        fileName: String, 
        mimeType: String, 
        content: LargeString,
        documentType : String
    )returns Document;
}