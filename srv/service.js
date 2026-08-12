const cds = require("@sap/cds");
const { uuid } = cds.utils;

const callDocumentAI = require("./documentAI");
const mapInvoice = require("./mapper");
const mapEducation = require("./educationMapper");

module.exports = cds.service.impl(async function () {

    const {
        Invoices,
        InvoiceItems,
        EducationDocuments
    } = this.entities;

    this.on("extractDocument", async (req) => {

        console.log("======================================");
        console.log("extractDocument Action Started");
        console.log("======================================");

        try {

            const {
                fileName,
                mimeType,
                content,
                documentType
            } = req.data;

            //------------------------------------------------------
            // Validate Input
            //------------------------------------------------------

            if (!fileName) {
                return req.error(400, "File name is required.");
            }

            if (!mimeType) {
                return req.error(400, "Mime type is required.");
            }

            if (!content) {
                return req.error(400, "File content is required.");
            }

            if (!documentType) {
                return req.error(400, "Document Type is required.");
            }

            console.log("File Name      :", fileName);
            console.log("Mime Type      :", mimeType);
            console.log("Document Type  :", documentType);

            //------------------------------------------------------
            // Convert Base64 to Buffer
            //------------------------------------------------------

            const buffer = Buffer.from(content, "base64");

            //------------------------------------------------------
            // Call SAP Document AI
            //------------------------------------------------------

            console.log("Calling SAP Document AI...");

            const docAIResponse = await callDocumentAI(
                buffer,
                fileName,
                mimeType,
                documentType
            );

            console.log("SAP Document AI Extraction Completed.");

            //------------------------------------------------------
            // Invoice Extraction
            //------------------------------------------------------

            if (documentType === "invoice") {

                console.log("Processing Invoice...");

                const invoice = mapInvoice(
                    docAIResponse,
                    fileName
                );

                const id = uuid();

                invoice.header.ID = id;

                //--------------------------------------------------
                // Save Invoice Header
                //--------------------------------------------------

                await INSERT.into(Invoices).entries(
                    invoice.header
                );

                //--------------------------------------------------
                // Save Invoice Items
                //--------------------------------------------------

                if (invoice.items && invoice.items.length > 0) {

                    invoice.items.forEach(item => {

                        item.invoice_ID = id;

                    });

                    await INSERT.into(InvoiceItems).entries(
                        invoice.items
                    );
                }

                console.log("Invoice Saved Successfully.");

                return {

                    ID: id,
                    documentType: "invoice",
                    fileName: fileName,
                    status: "EXTRACTED"

                };

            }

            //------------------------------------------------------
            // Custom Document Extraction
            //------------------------------------------------------

            if (documentType === "custom") {

                console.log("Processing Custom Document...");

                const education = mapEducation(
                    docAIResponse,
                    fileName
                );

                const id = uuid();

                education.ID = id;

                await INSERT.into(EducationDocuments).entries(
                    education
                );

                console.log("Custom Document Saved Successfully.");

                return {

                    ID: id,
                    documentType: "custom",
                    fileName: fileName,
                    status: "EXTRACTED"

                };

            }

            //------------------------------------------------------
            // Invalid Document Type
            //------------------------------------------------------

            return req.error(
                400,
                `Unsupported document type: ${documentType}`
            );

        }

        catch (err) {

            console.error("======================================");
            console.error("Document Extraction Failed");
            console.error(err);
            console.error("======================================");

            if (err.response) {

                console.error("Status :", err.response.status);
                console.error(
                    JSON.stringify(
                        err.response.data,
                        null,
                        2
                    )
                );

            }

            return req.error(
                500,
                err.message || "Document extraction failed."
            );

        }

    });

});