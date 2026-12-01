import { Device } from "./engine/utils/Device";
import { Logger } from "./engine/utils/Logger";
import { Misc } from "./engine/utils/Misc";
import GameCore from "./game-core";
import { PixiDisplayObject } from "./engine/display/pixi/PixiDisplayObject";
import { Engine } from "./engine/Engine";
// Group them into a single Utils namespace/object export
export const Utils = {
    Device,
    Logger,
    Misc,
};
export { Engine };
export { GameCore };
export { PixiDisplayObject };
export default GameCore;
//# sourceMappingURL=game-core-export.js.map