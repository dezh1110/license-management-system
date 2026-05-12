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

async function assignLicense(request, response) {
    try {
        const
            {
                licenseId,
                assignedTo
            } = request.body;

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

        matchedLicense.assignedTo = assignedTo;

        writeLicenses(licenses);

        return response.json(
            {
                message: 'License assigned',
                license: matchedLicense
            });
    }
    catch (error) {
        return response.status(500).json(
            {
                message: error.message
            });
    }
}

module.exports =
{
    assignLicense
};