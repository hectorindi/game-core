import {SynchronousLoader} from "./SynchronousLoader";
export class LoadManager {
    private synchronusLoader: any;
    constructor() {
        this.synchronusLoader = new SynchronousLoader();
    }

    /**
     *
     * @param {String} url
     * @param {function} oncomplete
     */
    loadConfig(url: string, oncomplete: Function) {
        this.synchronusLoader.loadJSONFile(url, oncomplete);
    }
}