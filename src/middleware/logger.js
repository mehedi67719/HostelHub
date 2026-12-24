"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const fs_1 = __importDefault(require("fs"));
const logger = async (req, res, next) => {
    const log = `\nMethod:${req.method} | URL: ${req.url} | Time:${Date.now()}\n`;
    fs_1.default.appendFile("loger.txt", log, (err) => {
        console.log(err);
    });
    next();
};
exports.default = logger;
//# sourceMappingURL=logger.js.map