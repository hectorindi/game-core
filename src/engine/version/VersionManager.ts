/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/

import { Utils } from "../../game-core-export";
import { EventHandler } from "../event/EventHandler";
/**
 * @classdesc Image Text
 * @constructs ImageText
 * @memberOf module:Game
 * @extends module:Titan.DisplayObject
 * @param {String} id
 */
export class VersionManager extends EventHandler {
    private versions: Map<string, string>;
    constructor(id) {
        super(id);

        this.versions = new Map();
    }

    /**
       *

       */
    initialize() {
        //this.originalX = this.x;
    }

    storeVersions(modules) {
        modules.forEach(
            (module) => {
                Utils.Logger.log(module.name + " v:" + module.version, true);
                this.versions.set(module.name, module.version);
            }
        );
    }

    getVersion(module) {
        return this.versions.get(module);
    }
    
    dispose() {
        super.dispose();
    }
}
