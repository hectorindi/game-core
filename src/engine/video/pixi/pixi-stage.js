/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import DisplayObject from "./pixi-display-object";
import Titan from "../../../core";
/**
 * @classdesc Stage
 * @constructs Stage
 * @extends module:Titan.DisplayObject
 * @memberOf module:Titan
 * @param {String} id
 */
export default class PixiStage extends DisplayObject {
    constructor(id) {
        super(id);
        this.index = 0;

        this.addInitializer(this.stageInitialize);
        this.addFormatter(this.stageFormat);
    }

    stageInitialize() {
        var engine = Titan.engine;

        //this.width = engine.content.viewportWidth;
        //this.height = engine.content.viewportHeight;

        //engine.addEventHandler("resize", this);
        engine.addEventHandler("update", this);
        //this.addEventListener("resize", this.onResize);
        this.addEventListener("update", this.onUpdate);

        engine.addEventHandler("onPause", this);
        this.addEventListener("onPause", this.onPause);

        engine.addEventHandler("onResume", this);
        this.addEventListener("onResume", this.onResume);
    }
    /**
     *
     * @param {Object} object
     */
    stageFormat(object) {
        if (object.view !== undefined) {
            this.view = object.view;
        }
        if (object.index !== undefined) {
            this.index = object.index;
        }
    }

    debugObjectDisplay() {}

    onPause() {
        this.interactiveChildren = false;
    }

    onResume() {
        this.interactiveChildren = true;
    }
    /**
     *
     * @param {Object} event
     */
    onResize(event) {
        this.width = event.width;
        this.height = event.height;
    }
    /**
     *
     * @param {type} event Not used

     */
    onUpdate(event) {
        this.updateObjectIndices();
    }
    /**
     *
     * @returns {Boolean}
     */
    hasContent() {
        var i = 0,
            child = null;
        for (i = 0; i < this.children.length; i = i + 1) {
            child = this.children[i];
            if (child.visible === true) {
                return true;
            }
        }
        return false;
    }
    
    updateObjectIndices() {
        var stack = [],
            i = 0,
            object = null,
            count = 0;

        stack.push(this);

        while (stack.length > 0) {
            object = stack.shift();
            object.objectIndex = count;

            for (i = object.children.length - 1; i > -1; i -= 1) {
                stack.unshift(object.children[i]);
            }

            count += 1;
        }
    }

    dispose() {
        var engine = Titan.engine;
        engine.removeEventHandler("update", this);

        //this.addEventListener("resize", this.onResize);
        this.removeEventListener("update", this.onUpdate);

        super.dispose();
    }
}
