"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const inex_1 = __importDefault(require("./config/inex"));
const db_1 = require("./db");
const main = async () => {
    (0, db_1.initDB)();
    app_1.default.listen(inex_1.default.port, () => {
        console.log(`Example app listening on port ${inex_1.default.port}`);
    });
};
main();
//# sourceMappingURL=server.js.map