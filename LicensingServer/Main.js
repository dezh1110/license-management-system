const cors = require("cors");
const express = require("express");
const dotenv = require("dotenv");

const { createLicense } = require("./Endpoints/CreateLicense");
const { checkLicense } = require("./Endpoints/CheckLicense");
const { revokeLicense } = require("./Endpoints/RevokeLicense");
const { assignLicense } = require("./Endpoints/AssignLicense");
const { ensureLogin } = require("./Endpoints/Middleware/EnsureLogin");

dotenv.config();

const application = express();

application.use(cors());
application.use(express.json());

application.post(
    "/CreateLicense",
    ensureLogin,
    createLicense
);

application.post(
    "/CheckLicense",
    checkLicense
);

application.post(
    "/RevokeLicense",
    ensureLogin,
    revokeLicense
);

application.post(
    "/AssignLicense",
    ensureLogin,
    assignLicense
);

application.listen(3000, () => {
    console.log("Licensing server running on port 3000");
});