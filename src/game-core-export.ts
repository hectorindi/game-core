import { Device } from "./engine/utils/Device";
import { Logger } from "./engine/utils/Logger";
import { Misc } from "./engine/utils/Misc";
import GameCore from "./game-core";


// Group them into a single Utils namespace/object export
export const Utils = {
  Device,
  Logger,
  Misc,
};
export { GameCore };
export default GameCore;