const { spawn } = require('child_process');
const path = require('path');

let validatorProcess = null;

function startValidator() {
    if (validatorProcess) {
        return;
    }

    validatorProcess = spawn(
        'node',
        [
            path.join(__dirname, '../Main.js')
        ],
        {
            stdio: 'inherit'
        }
    );

    validatorProcess.on(
        'exit',
        (exitCode) => {
            console.error(
                `Validator exited with code ${exitCode}`
            );

            validatorProcess = null;

            setTimeout(
                () => {
                    startValidator();
                },
                5000
            );
        }
    );
}

startValidator();