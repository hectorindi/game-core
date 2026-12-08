/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/

import Utils from "../../utils/utils";

// Target for use with Interpolator
// Allows functions to be specified in the passed properties and
// recalculates the total change for each property over the interpolator duration every update.
export class InterpolatorTarget
{
    constructor(target, properties)
    {
        this.target = target;
        this.properties = Utils.deepCopy(properties);

        this.initProperties();
    }

    dispose()
    {
        this.target = null;
        this.properties = null;
    }

    initProperties()
    {
        for (const PROP in this.properties)
        {
            const PROPERTY = this.properties[PROP];
            if (PROPERTY.start === null)
            {
                PROPERTY.start = this.target[PROP];
            }
        }
    }

    swapProperties()
    {
        for (const PROP in this.properties)
        {
            const PROPERTY = this.properties[PROP];
            const OLD_START = PROPERTY.start;
            PROPERTY.start = PROPERTY.end;
            PROPERTY.end = OLD_START;
        }
    }

    easeProperties(easingFunc, elapsed, duration, overshoot, amplitude, period)
    {
        if (easingFunc instanceof Function === false)
        {
            return;
        }

        for (const PROP in this.properties)
        {
            const PROPERTY = this.properties[PROP];
            let start = PROPERTY.start;
            if (PROPERTY.start instanceof Function)
            {
                start = PROPERTY.start();
            }
            let end = PROPERTY.end;
            if (PROPERTY.end instanceof Function)
            {
                end = PROPERTY.end();
            }
            if (PROPERTY.additive)
            {
                end += start;
            }
            const DELTA = end - start;
            this.target[PROP] = easingFunc(elapsed, start, DELTA, duration, overshoot, amplitude, period);
        }
    }
}