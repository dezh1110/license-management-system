const fetch = require('node-fetch');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');

const cachePath = path.join(
    __dirname,
    'ValidationCache.json'
);

function hashFile(filePath) {
    return crypto
        .createHash('sha256')
        .update(fs.readFileSync(filePath))
        .digest('hex');
}

function verifyIntegrity() {
    const manifestPath = path.join(
        __dirname,
        'IntegrityManifest.json'
    );

    const manifestObject = JSON.parse(
        fs.readFileSync(manifestPath, 'utf8')
    );

    for (const relativePath in manifestObject.files) {
        const expectedHash =
            manifestObject.files[relativePath];

        const actualHash =
            hashFile(
                path.join(__dirname, relativePath)
            );

        if (expectedHash !== actualHash) {
            console.error(
                `Integrity failed: ${relativePath}`
            );

            const licensePath = path.join(
                __dirname,
                'license.json'
            );

            if (fs.existsSync(licensePath)) {
                fs.unlinkSync(licensePath);
            }

            process.exit(1);
        }
    }

    console.log('Integrity verified');
}

async function makeRemoteValidationRequest(licenseObject) {
    const nonce = crypto.randomBytes(16).toString('hex');

    const requestBody =
    {
        licenseId: licenseObject.licenseId,
        serviceName: licenseObject.serviceName,
        machineHash: getMachineHash(),
        timestamp: Date.now(),
        nonce,
    };

    const response = await fetch(
        'http://localhost:3000/CheckLicense',
        {
            method: 'POST',
            headers:
            {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody),
        }
    );

    return response.json();
}

function getMachineHash() {
    const cpuModel = os.cpus()[0]?.model || 'unknown';

    const stableMachineData =
        [
            os.hostname(),
            cpuModel,
            os.platform(),
            os.arch(),
        ].join('|');

    return crypto
        .createHash('sha256')
        .update(stableMachineData)
        .digest('hex');
}

function verifySignature(payloadObject, signature) {
    const publicKey = fs.readFileSync(
        path.join(__dirname, 'public.pem'),
        'utf8'
    );

    try {
        return crypto.verify(
            null,
            Buffer.from(JSON.stringify(payloadObject)),
            publicKey,
            Buffer.from(signature, 'base64')
        );
    }
    catch {
        return false;
    }
}

function readValidationCache() {
    return JSON.parse(
        fs.readFileSync(cachePath, 'utf8')
    );
}

function writeValidationCache(cacheObject) {
    fs.writeFileSync(
        cachePath,
        JSON.stringify(cacheObject, null, 4)
    );
}

async function validateLicense() {
    try {
        verifyIntegrity();

        const licensePath = path.join(
            __dirname,
            'license.json'
        );

        if (!fs.existsSync(licensePath)) {
            console.error('License missing');
            process.exit(1);
        }

        const licenseObject = JSON.parse(
            fs.readFileSync(licensePath, 'utf8')
        );

        const cacheObject = readValidationCache();

        const
            {
                signature,
                ...licensePayload
            } = licenseObject;

        const localValidation = verifySignature(
            licensePayload,
            signature
        );

        if (!localValidation) {
            console.error('Local signature invalid');
            process.exit(1);
        }

        if (licenseObject.machineHash !== getMachineHash()) {
            console.error('Machine mismatch');
            process.exit(1);
        }

        const currentTime = Date.now();

        if (cacheObject.nextCheckDue > currentTime) {
            console.log('Using cached validation');
            return;
        }

        try {
            const remoteValidationResponse =
                await makeRemoteValidationRequest(licenseObject);

            const
                {
                    signature: responseSignature,
                    ...responsePayload
                } = remoteValidationResponse;

            const validResponseSignature = verifySignature(
                responsePayload,
                responseSignature
            );

            if (!validResponseSignature) {
                console.error('Remote signature invalid');
                process.exit(1);
            }

            if (!remoteValidationResponse.valid) {
                console.error(remoteValidationResponse.reason);
                process.exit(1);
            }

            const nextCheckDue =
                currentTime
                + (
                    licenseObject.checkIntervalDays
                    * 24
                    * 60
                    * 60
                    * 1000
                );

            writeValidationCache(
                {
                    lastChecked: currentTime,
                    lastSuccessfulRemoteCheck: currentTime,
                    nextCheckDue,
                    serverResult: 'valid',
                    failCount: 0
                });

            console.log('Remote validation success');
        }
        catch {
            const gracePeriodMilliseconds =
                licenseObject.gracePeriodDays
                * 24
                * 60
                * 60
                * 1000;

            const timeSinceLastSuccess =
                currentTime
                - cacheObject.lastSuccessfulRemoteCheck;

            if (timeSinceLastSuccess <= gracePeriodMilliseconds) {
                cacheObject.failCount += 1;

                writeValidationCache(cacheObject);

                console.log('Grace period active');
                return;
            }

            console.error('Grace period exceeded');
            process.exit(1);
        }
    }
    catch (error) {
        console.error(error.message);
        process.exit(1);
    }
}

validateLicense();