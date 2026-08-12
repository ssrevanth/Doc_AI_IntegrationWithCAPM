const axios = require("axios");
const FormData = require("form-data");
const creds = require("./credentials");

console.log("=================================");
console.log("SAP Document AI Configuration");
console.log("API URL:", creds.apiUrl);
console.log("Token URL:", creds.tokenUrl);
console.log("Client ID:", creds.clientId);
console.log("=================================");


// =========================================================
// GET OAUTH TOKEN
// =========================================================

async function getToken() {

    if (!creds.clientId) {
        throw new Error("Document AI clientId is missing.");
    }

    if (!creds.clientSecret) {
        throw new Error("Document AI clientSecret is missing.");
    }

    if (!creds.tokenUrl) {
        throw new Error("Document AI tokenUrl is missing.");
    }

    console.log("Generating OAuth Token...");

    const params = new URLSearchParams();

    params.append(
        "grant_type",
        "client_credentials"
    );

    params.append(
        "client_id",
        creds.clientId
    );

    params.append(
        "client_secret",
        creds.clientSecret
    );

    const response = await axios.post(
        creds.tokenUrl,
        params.toString(),
        {
            headers: {
                "Content-Type":
                    "application/x-www-form-urlencoded"
            }
        }
    );

    if (!response.data || !response.data.access_token) {
        throw new Error(
            "OAuth token was not returned by SAP Document AI."
        );
    }

    console.log("OAuth Token Generated Successfully.");

    return response.data.access_token;
}


// =========================================================
// SUBMIT DOCUMENT TO SAP DOCUMENT AI
// =========================================================

async function submitJob(
    token,
    buffer,
    fileName,
    mimeType,
    documentType
) {

    if (!creds.apiUrl) {
        throw new Error(
            "Document AI API URL is missing."
        );
    }

    const form = new FormData();

    // -----------------------------------------------------
    // Attach document
    // -----------------------------------------------------

    form.append(
        "file",
        buffer,
        {
            filename: fileName,
            contentType: mimeType
        }
    );


    // -----------------------------------------------------
    // Build SAP Document AI options
    // -----------------------------------------------------

    let options;


    // =====================================================
    // INVOICE
    // =====================================================

    if (documentType === "invoice") {

        options = {

            clientId: "default",

            documentType: "invoice",

            schemaName: "SAP_invoice_schema"

        };

    }


    // =====================================================
    // CUSTOM DOCUMENT
    // =====================================================

    else if (documentType === "custom") {

        options = {

            clientId: "default",

            documentType: "custom",

            schemaName: "certificateExtraction_schema",

            schemaVersion: "2"

        };

    }


    // =====================================================
    // INVALID DOCUMENT TYPE
    // =====================================================

    else {

        throw new Error(
            `Unsupported document type: ${documentType}`
        );

    }


    console.log(
        "================================="
    );

    console.log(
        "Submitting Document AI Job"
    );

    console.log(
        "File Name      :",
        fileName
    );

    console.log(
        "Mime Type      :",
        mimeType
    );

    console.log(
        "Document Type  :",
        documentType
    );

    console.log(
        "Document AI Options:"
    );

    console.log(
        JSON.stringify(
            options,
            null,
            2
        )
    );

    console.log(
        "================================="
    );


    // -----------------------------------------------------
    // Append options
    // -----------------------------------------------------

    form.append(
        "options",
        JSON.stringify(options)
    );


    // -----------------------------------------------------
    // Submit job
    // -----------------------------------------------------

    const url =
        `${creds.apiUrl}/document/jobs`;

    console.log(
        "POST:",
        url
    );


    try {

        const response = await axios.post(
            url,
            form,
            {
                headers: {
                    ...form.getHeaders(),
                    Authorization:
                        `Bearer ${token}`
                },

                maxContentLength:
                    Infinity,

                maxBodyLength:
                    Infinity
            }
        );


        console.log(
            "Document AI Job Response:"
        );

        console.log(
            JSON.stringify(
                response.data,
                null,
                2
            )
        );


        if (
            !response.data ||
            !response.data.id
        ) {

            throw new Error(
                "SAP Document AI did not return a job ID."
            );

        }


        return response.data.id;

    }
    catch (err) {

        console.error(
            "================================="
        );

        console.error(
            "Document AI Submit Error"
        );

        console.error(
            "================================="
        );

        if (err.response) {

            console.error(
                "HTTP Status:",
                err.response.status
            );

            console.error(
                "Response:"
            );

            console.error(
                JSON.stringify(
                    err.response.data,
                    null,
                    2
                )
            );

        }
        else {

            console.error(
                err.message
            );

        }

        throw err;

    }
}


// =========================================================
// POLL DOCUMENT AI JOB
// =========================================================

async function pollJob(
    token,
    jobId,
    maxAttempts = 30,
    interval = 3000
) {

    const url =
        `${creds.apiUrl}/document/jobs/${jobId}`;

    console.log(
        "Polling Job:",
        jobId
    );


    for (
        let attempt = 1;
        attempt <= maxAttempts;
        attempt++
    ) {

        console.log(
            `Polling attempt ${attempt}/${maxAttempts}`
        );


        try {

            /*
             * extractedValues=true is important.
             *
             * SAP Document AI returns the actual
             * extracted field values in the result.
             */

            const response =
                await axios.get(
                    url,
                    {
                        params: {
                            extractedValues: true,
                            returnNullValues: true
                        },

                        headers: {
                            Authorization:
                                `Bearer ${token}`
                        }
                    }
                );


            const job =
                response.data;


            console.log(
                "Job Status:",
                job.status
            );


            // -------------------------------------------------
            // SUCCESS
            // -------------------------------------------------

            if (
                job.status === "DONE"
            ) {

                console.log(
                    "Document AI Extraction DONE."
                );


                console.log(
                    "Schema Name:",
                    job.schemaName
                );

                console.log(
                    "Schema Version:",
                    job.schemaVersion
                );


                console.log(
                    "Document Type:",
                    job.documentType
                );


                console.log(
                    "Extracted Data:"
                );

                console.log(
                    JSON.stringify(
                        job.extraction,
                        null,
                        2
                    )
                );


                return job;

            }


            // -------------------------------------------------
            // FAILED
            // -------------------------------------------------

            if (
                job.status === "FAILED"
            ) {

                throw new Error(
                    `SAP Document AI job failed: ${
                        JSON.stringify(job)
                    }`
                );

            }


        }
        catch (err) {

            console.error(
                "Error while polling Document AI:"
            );

            if (err.response) {

                console.error(
                    "HTTP Status:",
                    err.response.status
                );

                console.error(
                    JSON.stringify(
                        err.response.data,
                        null,
                        2
                    )
                );

            }

            throw err;

        }


        // -----------------------------------------------------
        // Wait before next polling attempt
        // -----------------------------------------------------

        await new Promise(
            resolve =>
                setTimeout(
                    resolve,
                    interval
                )
        );

    }


    throw new Error(
        "Document AI extraction timed out."
    );
}


// =========================================================
// MAIN FUNCTION
// =========================================================

module.exports = async function (
    buffer,
    fileName,
    mimeType,
    documentType
) {

    try {

        console.log(
            "================================="
        );

        console.log(
            "SAP Document AI Extraction Started"
        );

        console.log(
            "================================="
        );


        // -----------------------------------------------------
        // Validate
        // -----------------------------------------------------

        if (!buffer) {

            throw new Error(
                "Document buffer is empty."
            );

        }

        if (!fileName) {

            throw new Error(
                "File name is missing."
            );

        }

        if (!mimeType) {

            throw new Error(
                "Mime type is missing."
            );

        }

        if (!documentType) {

            throw new Error(
                "Document type is missing."
            );

        }


        // -----------------------------------------------------
        // Get Token
        // -----------------------------------------------------

        const token =
            await getToken();


        // -----------------------------------------------------
        // Submit Job
        // -----------------------------------------------------

        const jobId =
            await submitJob(
                token,
                buffer,
                fileName,
                mimeType,
                documentType
            );


        console.log(
            "Job Submitted:",
            jobId
        );


        // -----------------------------------------------------
        // Poll Job
        // -----------------------------------------------------

        const result =
            await pollJob(
                token,
                jobId
            );


        // -----------------------------------------------------
        // Final result
        // -----------------------------------------------------

        console.log(
            "================================="
        );

        console.log(
            "SAP Document AI Extraction Completed"
        );

        console.log(
            "================================="
        );


        return result;

    }
    catch (err) {

        console.error(
            "================================="
        );

        console.error(
            "SAP Document AI Error"
        );

        console.error(
            "================================="
        );


        if (err.response) {

            console.error(
                "HTTP Status:",
                err.response.status
            );

            console.error(
                "Response:"
            );

            console.error(
                JSON.stringify(
                    err.response.data,
                    null,
                    2
                )
            );

        }
        else {

            console.error(
                err.message
            );

        }


        throw err;

    }

};