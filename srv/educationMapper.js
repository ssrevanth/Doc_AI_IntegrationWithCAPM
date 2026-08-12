module.exports = function (docAIResponse, fileName) {

    console.log("=================================");
    console.log("Education Mapper Started");
    console.log("=================================");
    const headerFields = {};

    // -----------------------------------------------------
    // Read SAP Document AI Header Fields
    // -----------------------------------------------------

    (
        docAIResponse.extraction?.headerFields || []
    ).forEach(field => {

        headerFields[field.name] =
            field.value ?? null;

    });


    console.log(
        "Extracted Custom Fields:"
    );

    console.log(
        JSON.stringify(
            headerFields,
            null,
            2
        )
    );


    // -----------------------------------------------------
    // Build Education Document
    // -----------------------------------------------------

    const education = {

        educationLevel:
            headerFields.educationLevel ??
            null,


        institutionName:
            headerFields.institutionName ??
            null,


        specialization:
            headerFields.specialization ??
            null,


        marks:
            headerFields.marks != null
                ? Number(headerFields.marks)
                : null,


        passedOutYear:
            headerFields.passedOutYear != null
                ? String(headerFields.passedOutYear)
                : null,


        status:
            "EXTRACTED",


        fileName:
            fileName,


        rawResponse:
            JSON.stringify(
                docAIResponse
            )

    };


    console.log(
        "Mapped Education Document:"
    );

    console.log(
        JSON.stringify(
            education,
            null,
            2
        )
    );


    return education;

};