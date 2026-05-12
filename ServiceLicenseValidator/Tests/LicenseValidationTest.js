const { execSync } = require('child_process');

function runTest() {
    try {
        const output =
            execSync(
                'node ../Main.js'
            ).toString();

        console.log(
            'Test output:',
            output
        );
    }
    catch (error) {
        console.error(
            'Test failed:',
            error.message
        );
    }
}

runTest();