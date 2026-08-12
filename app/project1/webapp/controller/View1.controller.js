sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (Controller, MessageToast, MessageBox) {

    "use strict";

    return Controller.extend("project1.controller.View1", {

        // =========================================================
        // INITIALIZATION
        // =========================================================

        onInit: function () {

            this._selectedFile = null;

            // Default = Invoice
            this.byId("docTypeSelect").setSelectedKey("invoice");

            // Show Invoice
            this.byId("invoicePanel").setVisible(true);

            // Hide Custom
            this.byId("educationPanel").setVisible(false);

        },


        // =========================================================
        // DOCUMENT TYPE CHANGE
        // =========================================================
        onDocumentTypeChange: function () {

            const sDocType =
                this.byId("docTypeSelect").getSelectedKey();

            console.log(
                "Selected Document Type:",
                sDocType
            );

            if (sDocType === "invoice") {

                // Show Invoice panel
                this.byId("invoicePanel").setVisible(true);

                // Hide Custom panel
                this.byId("educationPanel").setVisible(false);

            } else if (sDocType === "custom") {

                // Hide Invoice panel
                this.byId("invoicePanel").setVisible(false);

                // Show Custom panel
                this.byId("educationPanel").setVisible(true);

            }

        },
        // =========================================================
        // FILE CHANGE
        // =========================================================

        onFileChange: function (oEvent) {

            const aFiles =
                oEvent.getParameter("files");

            if (!aFiles || aFiles.length === 0) {

                this._selectedFile = null;

                return;
            }

            this._selectedFile = aFiles[0];

            console.log(
                "Selected File:",
                this._selectedFile.name
            );

        },


        // =========================================================
        // CONVERT FILE TO BASE64
        // =========================================================

        _convertToBase64: function (oFile) {

            return new Promise(function (resolve, reject) {

                const reader = new FileReader();

                reader.onload = function (oEvent) {

                    const sDataUrl =
                        oEvent.target.result;

                    const sBase64 =
                        sDataUrl.split(",")[1];

                    resolve(sBase64);

                };

                reader.onerror = function (oError) {

                    reject(oError);

                };

                reader.readAsDataURL(oFile);

            });

        },


        // =========================================================
        // UPLOAD AND EXTRACT
        // =========================================================

        onUploadPress: async function () {

            try {

                // -------------------------------------------------
                // Check file
                // -------------------------------------------------

                if (!this._selectedFile) {

                    MessageBox.warning(
                        "Please select a document."
                    );

                    return;
                }


                // -------------------------------------------------
                // Get selected document type
                // -------------------------------------------------

                const sDocType =
                    this.byId("docTypeSelect").getSelectedKey();

                console.log(
                    "Selected Document Type:",
                    sDocType
                );


                // -------------------------------------------------
                // Show busy indicator
                // -------------------------------------------------

                this.byId(
                    "busyIndicator"
                ).setVisible(true);


                // -------------------------------------------------
                // Convert file to Base64
                // -------------------------------------------------

                const sBase64 =
                    await this._convertToBase64(
                        this._selectedFile
                    );


                // -------------------------------------------------
                // Get OData model
                // -------------------------------------------------

                const oModel =
                    this.getView().getModel();


                // -------------------------------------------------
                // Bind CAP action
                // -------------------------------------------------

                const oAction =
                    oModel.bindContext(
                        "/extractDocument(...)"
                    );


                // -------------------------------------------------
                // Set CAP action parameters
                // -------------------------------------------------

                oAction.setParameter(
                    "fileName",
                    this._selectedFile.name
                );

                oAction.setParameter(
                    "mimeType",
                    this._selectedFile.type
                );

                oAction.setParameter(
                    "content",
                    sBase64
                );

                // IMPORTANT:
                // Send selected document type to CAP
                oAction.setParameter(
                    "documentType",
                    sDocType
                );


                // -------------------------------------------------
                // Log request
                // -------------------------------------------------

                console.log(
                    "Calling extractDocument with:",
                    {
                        fileName: this._selectedFile.name,
                        mimeType: this._selectedFile.type,
                        documentType: sDocType
                    }
                );


                // -------------------------------------------------
                // Execute CAP action
                // -------------------------------------------------

                await oAction.execute();


                // -------------------------------------------------
                // Get returned Document object
                // -------------------------------------------------

                const oResult =
                    oAction
                        .getBoundContext()
                        .getObject();

                console.log(
                    "Extraction Result:",
                    oResult
                );

                // =========================================================
                // REFRESH TABLE AFTER EXTRACTION
                // =========================================================

                if (sDocType === "invoice") {

                    const oInvoiceBinding =
                        this.byId("invoiceTable").getBinding("items");

                    if (oInvoiceBinding) {
                        console.log("Refreshing invoice table...");
                        await oInvoiceBinding.requestRefresh();
                        console.log("Invoice table refreshed.");
                    }

                    this.byId("invoicePanel").setVisible(true);
                    this.byId("educationPanel").setVisible(false);

                } else if (sDocType === "custom") {

                    const oEducationBinding =
                        this.byId("educationTable").getBinding("items");

                    if (oEducationBinding) {
                        console.log("Refreshing education table...");
                        await oEducationBinding.requestRefresh();
                        console.log("Education table refreshed.");
                    }

                    this.byId("invoicePanel").setVisible(false);
                    this.byId("educationPanel").setVisible(true);
                }
                // -------------------------------------------------
                // Clear FileUploader
                // -------------------------------------------------

                this.byId(
                    "fileUploader"
                ).clear();

                this._selectedFile = null;


                // -------------------------------------------------
                // Success message
                // -------------------------------------------------

                if (sDocType === "invoice") {

                    MessageToast.show(
                        "Invoice extracted successfully."
                    );

                } else {

                    MessageToast.show(
                        "Custom document extracted successfully."
                    );

                }

            }
            catch (oError) {

                console.error(
                    "Document extraction error:",
                    oError
                );

                MessageBox.error(
                    oError.message ||
                    "Document extraction failed."
                );

            }
            finally {

                this.byId(
                    "busyIndicator"
                ).setVisible(false);

            }

        }

    });

});