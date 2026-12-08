/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/

"use strict";
/**
 * @classdesc Stage Manager
 * @constructs StageManager
 * @memberOf module:Titan
 */
export class StageManager {
    private stages: any;
    private camera: any;
    constructor() {
        this.stages = [];
    }
    /**
     * Adds a stage JSON to the array of current stages and sorts that array by id
     * @param {JSON} stage
     */
    addStage(stage) {
        var i = 0,
            j = 0;
        this.stages.push(stage);
        this.stages.sort(function (stageA, stageB) {
            if (stageA.index < stageB.index) {
                return -1;
            } else if (stageA.index > stageB.index) {
                return 1;
            } else {
                return 0;
            }
        });
    }
    /**
     *
     * @param {String} id
     * @returns {JSON | null} Returns the stage JSON with matching id (returns null if stage not found)
     */
    getStageById(id) {
        var i = 0,
            stage = null;
        for (i = 0; i < this.stages.length; i = i + 1) {
            stage = this.stages[i];
            if (stage.id === id) {
                return stage;
            }
        }
        return null;
    }
    /**
     *
     * @param {JSON} stage
     */
    removeStage(stage) {
        var i = 0,
            current = null;
        for (i = 0; i < this.stages.length; i = i + 1) {
            current = this.stages[i];
            if (current === stage) {
                this.stages.splice(i, 1);
                i--;
            }
        }
    }
    /**
     *
     * @param {module:Titan.CanvasDriver} videoDriver
     */
    drawAllStages(videoDriver) {
        var i = 0;
        for (i = 0; i < this.stages.length; i += 1) {
            videoDriver.render(this.stages[i]);
        }
    }
    /**
     *
     * @param {module:Titan.CanvasDriver} videoDriver
     * @param {JSON} stage
     */
    drawStage(videoDriver, stage) {
        if (stage.hasContent() === false) {
            return;
        }
        videoDriver.render(stage);
    }
    /**
     * Gets an object from the given stage or the stage at the specified index in the stages array, which has a matching id
     * @param {String} id The id of the object to find
     * @param {Integer | JSON} start If 'start' is undefined or -1 then all stages are added to queue and checked. If 'start' is a positive Integer it will be used as an index to get the stage, from the stages array, to be checked. Alternatively, 'start' can be the stage JSON to check.
     * @returns {Object | null}
     */
    public getObjectById(id, start?) {
        if (!id) {
            return null;
        }

        var queue = [],
            object = null,
            i = 0;
        if (start === undefined) {
            for (i = 0; i < this.stages.length; i = i + 1) {
                queue.push(this.stages[i]);
            }
        } else if (typeof start === "number") {
            if (start > -1 && start < this.stages.length) {
                queue.push(this.stages[start]);
            } else {
                for (i = 0; i < this.stages.length; i = i + 1) {
                    queue.push(this.stages[i]);
                }
            }
        } else {
            queue.push(start);
        }

        while (queue.length > 0) {
            object = queue.pop(); //Faster than shift
            if (object.id === id) {
                return object;
            }
            for (i = 0; i < object.children.length; i = i + 1) {
                queue.push(object.children[i]);
            }
        }
        return null;
    }
    /**
     * Calls the initialize function for the object and all its children
     * @param {Object} object
     */
    initializeObject(object) {
        var stack = [],
            i = 0;

        stack.push(object);

        while (stack.length > 0) {
            object = stack.pop();
            if (object.id !== undefined) {
                for (i = 0; i < object.children.length; i = i + 1) {
                    stack.push(object.children[i]);
                }
                object.processInitializers();
            }
        }
    }
    /**
     *
     * @param {Number} index
     * @returns {JSON | null} Returns stage JSON at specified index (returns null if stage at index not found)
     */
    getStageAtIndex(index) {
        if (index > -1 && index < this.stages.length) {
            return this.stages[index];
        }
        return null;
    }
    /**
     *
     * @returns {stage-manager_L6.DisplayObject}
     */
    getCamera() {
        return this.camera;
    }

    forEachStage(func)
    {
        if (func instanceof Function === false)
        {
            return;
        }

        for(const STAGE of this.stages)
        {
            func(STAGE);
        }
    }
}
