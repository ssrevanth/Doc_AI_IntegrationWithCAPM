const vcap = JSON.parse(process.env.VCAP_SERVICES || "{}");

// Support both Trial and Standard service labels
const docAIService =
    vcap["document-information-extraction"]?.[0] ||
    vcap["document-information-extraction-trial"]?.[0];

const docAI = docAIService?.credentials;

console.log("Document AI Service Found:", !!docAI);
console.log("Token URL:", docAI?.uaa?.url);
console.log("API URL:", docAI?.url);

module.exports = {

    clientId:
        docAI?.uaa?.clientid ||
        docAI?.clientid ||
        process.env.DOCAI_CLIENT_ID,

    clientSecret:
        docAI?.uaa?.clientsecret ||
        docAI?.clientsecret ||
        process.env.DOCAI_CLIENT_SECRET,

    tokenUrl:
        docAI?.uaa?.url
            ? `${docAI.uaa.url}/oauth/token`
            : process.env.DOCAI_TOKEN_URL,

    // apiUrl:
    //     docAI?.url ||
    //     process.env.DOCAI_API_URL

    apiUrl:
        docAI
            ? `${docAI.url}${docAI.resturl.replace(/\/$/, "")}`
            : process.env.DOCAI_API_URL
};