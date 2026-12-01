import { Engine } from './engine/Engine';
import { DeviceConfigs, OnCompleteCallback, CanvasType, UrlStubs } from './types';
declare class GameCore {
    private _engine;
    private loadManager;
    constructor();
    get engine(): Engine | null;
    set engine(engine: Engine);
    initializeExt(configs: DeviceConfigs, classDefs: Record<string, any>, // or specific class definitions object
    canvas?: CanvasType | OnCompleteCallback | null, // handles optional overloading if canvas is skipped
    oncomplete?: OnCompleteCallback, urlParamsToStub?: UrlStubs): void;
    protected stubUrlVariables(urlVariables: any, paramsToStub: any): void;
    /**
     * Using the config file supplied initializes all sections of the game in the following order
     * [Plugins]{@link module:Titan.Core.initializePlugins}
     * [Fonts]{@link module:Titan.Core.initializeFonts}
     * [Assets]{@link module:Titan.Core.initializeAssets}
     * [Components]{@link module:Titan.Core.initializeComponents}
     * [Stages]{@link module:Titan.Core.initializeStages}
     * [HTML]{@link module:Titan.Core.initializeHTML}
     * [Audio]{@link module:Titan.Core.initializeAudio}
     *
     * @param {JSON} config Config file containt asset locations
     * @param {Hashmap[]} urlVariables Variables to modify urls based on language vendor and operator loadin the game
     * @param {Object} canvas Canvas object
     * @param {function} oncomplete On complete call back function
     *
     */
    initializeEngine(config: any, urlVariables: any, classDefs: any, canvas: any, oncomplete: any): void;
    CheckLanguage(): void;
    initializeRules(filepath: any, onComplete: any): void;
    /**
     * Store url variables in hashmap and remove them from the url
     * @returns {Hashmap[]} Key value pairs array
     */
    processURLVariables(): never[];
    /**
     * Create an instance of the relevant engine for the device being used
     * @returns {module:Titan.WebEngine} The relevant engine for device being used
     */
    createEngine(): Engine;
}
declare const _default: GameCore;
export default _default;
//# sourceMappingURL=game-core.d.ts.map