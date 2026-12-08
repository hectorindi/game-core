/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import Video from "../../video/video";
import { Event } from "../../event/event";
import Titan from "../../..//core";

const DisplayObject = Video.Display.DisplayObject;
/**
 * @classdesc BaseParticle
 * @constructs BaseParticle
 * @extends module:Titan.DisplayObject
 * @memberOf module:Titan
 * @param {String} id
 */
export class BaseParticle extends DisplayObject {
    constructor(id) {
        super(id);
    }

    /**
     *
     * @param {*} event
     */
    update(event) {
        //override
    }
    /**
     *
     * @param {*} event
     */
    init(event) {
        //override
    }
    /**
     *
     * @param {*} event
     */
    stop(event) {
        //override
    }

}
