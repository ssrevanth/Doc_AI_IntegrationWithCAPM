module.exports = function (docAIResponse, fileName) {

    // -----------------------------
    // Read Header Fields
    // -----------------------------

    const headerFields = {};

    (docAIResponse.extraction?.headerFields || []).forEach(field => {

        headerFields[field.name] = field.value ?? null;

    });

    // -----------------------------
    // Read Line Items
    // -----------------------------

    const items = [];

    (docAIResponse.extraction?.lineItems || []).forEach(row => {

        const line = {};

        row.forEach(field => {

            line[field.name] = field.value ?? null;

        });

        items.push({

            description: line.description || null,

            quantity: line.quantity
                ? Number(line.quantity)
                : null,

            unitPrice: line.unitPrice
                ? Number(line.unitPrice)
                : null,

            amount: line.netAmount
                ? Number(line.netAmount)
                : null

        });

    });

    // -----------------------------
    // Return Object
    // -----------------------------

    return {

        header: {

            invoiceNumber:

                headerFields.documentNumber ||

                headerFields.invoiceNumber ||

                null,

            invoiceDate:

                headerFields.documentDate ||

                headerFields.invoiceDate ||

                null,

            vendorName:

                headerFields.senderName ||

                headerFields.vendorName ||

                null,

            vendorAddress:

                headerFields.senderAddress ||

                headerFields.vendorAddress ||

                null,

            customerName:

                headerFields.receiverName ||

                headerFields.customerName ||

                null,

            customerAddress:

                headerFields.receiverAddress ||

                headerFields.customerAddress ||

                null,

            purchaseOrder:

                headerFields.purchaseOrderNumber ||

                headerFields.purchaseOrder ||

                null,

            currency:

                headerFields.currencyCode ||

                headerFields.currency ||

                null,

            totalAmount:

                headerFields.grossAmount != null

                    ? Number(headerFields.grossAmount)

                    : null,

            taxAmount:

                headerFields.taxAmount != null

                    ? Number(headerFields.taxAmount)

                    : null,

            netAmount:

                headerFields.netAmount != null

                    ? Number(headerFields.netAmount)

                    : null,

            dueDate:

                headerFields.dueDate ||

                null,

            paymentTerms:

                headerFields.paymentTerms ||

                null,

            status: "EXTRACTED",

            fileName: fileName,

            rawResponse: JSON.stringify(docAIResponse)

        },

        items: items

    };

};