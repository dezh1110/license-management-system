const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { v4: generateUuid } = require('uuid');

function signPayload(payloadObject) {
    const privateKey = fs.readFileSync(
        path.join(__dirname, '../private.pem'),
        'utf8'
    );

    return crypto.sign(
        null,
        Buffer.from(JSON.stringify(payloadObject)),
        privateKey
    ).toString('base64');
}

function readLicenses() {
    const databasePath = path.join(
        __dirname,
        '../Database/Licenses.json'
    );

    return JSON.parse(
        fs.readFileSync(databasePath, 'utf8')
    );
}

function writeLicenses(licenses) {
    const databasePath = path.join(
        __dirname,
        '../Database/Licenses.json'
    );

    fs.writeFileSync(
        databasePath,
        JSON.stringify(licenses, null, 4)
    );
}

async function createLicense(request, response) {
    try {
        const
            {
                instituteId,
                serviceName,
                validationMode,
                expiry,
                machineHash,
                features,
                gracePeriodDays,
                checkIntervalDays
            } = request.body;

        const licensePayload =
        {
            licenseId: generateUuid(),
            instituteId,
            serviceName,
            validationMode,
            expiry,
            machineHash,
            features,
            gracePeriodDays,
            checkIntervalDays,
            issuedAt: new Date().toISOString(),
            revoked: false
        };

        const signature =
            signPayload(licensePayload);

        const fullLicense =
        {
            ...licensePayload,
            signature
        };

        const licenses = readLicenses();

        licenses.push(fullLicense);

        writeLicenses(licenses);

        response.json(fullLicense);
    }
    catch (error) {
        response.status(500).json(
            {
                message: 'License creation failed',
                error: error.message
            });
    }
}

module.exports = { createLicense };