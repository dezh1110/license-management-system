const fs = require('fs');
const path = require('path');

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

async function revokeLicense(request, response) {
    const { licenseId } = request.body;

    const licenses = readLicenses();

    const matchedLicense =
        licenses.find(
            (license) =>
                license.licenseId === licenseId
        );

    if (!matchedLicense) {
        return response.status(404).json(
            {
                message: 'License not found'
            });
    }

    matchedLicense.revoked = true;

    writeLicenses(licenses);

    response.json(
        {
            message: 'License revoked'
        });
}

module.exports = { revokeLicense };