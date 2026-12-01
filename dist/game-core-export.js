"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PixiDisplayObject = exports.GameCore = exports.Engine = exports.Utils = void 0;
const Device_1 = require("./engine/utils/Device");
const Logger_1 = require("./engine/utils/Logger");
const Misc_1 = require("./engine/utils/Misc");
const game_core_1 = __importDefault(require("./game-core"));
exports.GameCore = game_core_1.default;
const PixiDisplayObject_1 = require("./engine/display/pixi/PixiDisplayObject");
Object.defineProperty(exports, "PixiDisplayObject", { enumerable: true, get: function () { return PixiDisplayObject_1.PixiDisplayObject; } });
const Engine_1 = require("./engine/Engine");
Object.defineProperty(exports, "Engine", { enumerable: true, get: function () { return Engine_1.Engine; } });
// Group them into a single Utils namespace/object export
exports.Utils = {
    Device: Device_1.Device,
    Logger: Logger_1.Logger,
    Misc: Misc_1.Misc,
};
exports.default = game_core_1.default;
//# sourceMappingURL=game-core-export.js.map