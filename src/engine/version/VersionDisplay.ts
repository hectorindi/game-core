import PixiTextObject from "../display/pixi/PixiTextObject";
import { Engine } from "../Engine";

/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
("use strict");
/**
 * @classdesc Image Text
 * @constructs ImageText
 * @memberOf module:Game
 * @extends module:Titan.DisplayObject
 * @param {String} id
 */
export class VersionDisplay extends PixiTextObject {
    private moduleName;
    constructor(id) {
        super(id);
        VersionDisplay.prototype.construct.call(this, id);
    }

    construct(id) {
        //this.addInitializer(VersionDisplay.prototype.initialize);
        //this.addFormatter(VersionDisplay.prototype.format);
    }

    initialize() {
        this.text = "V:" + Engine.getInstance().versionManager.getVersion(this.moduleName);
    }

    /**
       *
       * @param {Object} object

       */
    format(object) {
        if (object.moduleName !== undefined) {
            this.moduleName = object.moduleName;
        }
    }

    /**
       *

       */
    dispose() {
        // this.clear();
        // this.Images = null;
        super.dispose();
    }
}
