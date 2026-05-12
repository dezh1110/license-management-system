const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const usedNonces = new Set();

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

async function checkLicense(request, response) {
    try {
        const
            {
                licenseId,
                machineHash,
                nonce
            } = request.body;

        if (usedNonces.has(nonce)) {
            return response.status(400).json(
                {
                    valid: false,
                    reason: 'Replay attack detected'
                });
        }

        usedNonces.add(nonce);

        const licenses = readLicenses();

        const matchedLicense =
            licenses.find(
                (license) =>
                    license.licenseId === licenseId
            );

        if (!matchedLicense) {
            return response.json(
                {
                    valid: false,
                    reason: 'License not found',
                    signature: signPayload(
                        {
                            valid: false,
                            reason: 'License not found'
                        })
                });
        }

        if (matchedLicense.revoked) {
            return response.json(
                {
                    valid: false,
                    reason: 'License revoked',
                    signature: signPayload(
                        {
                            valid: false,
                            reason: 'License revoked'
                        })
                });
        }

        if (matchedLicense.machineHash !== machineHash) {
            return response.json(
                {
                    valid: false,
                    reason: 'Machine mismatch',
                    signature: signPayload(
                        {
                            valid: false,
                            reason: 'Machine mismatch'
                        })
                });
        }

        const payload =
        {
            valid: true,
            checkedAt: Date.now()
        };

        response.json(
            {
                ...payload,
                signature: signPayload(payload)
            });
    }
    catch (error) {
        response.status(500).json(
            {
                message: 'License check failed',
                error: error.message
            });
    }
}

module.exports = { checkLicense };