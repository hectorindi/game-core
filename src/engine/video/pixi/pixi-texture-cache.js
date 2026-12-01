/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
"use strict";

export default class PixiTextureCache {
    constructor() {
        this.cache = {};
    }

    cacheTexture(texture, id, groupName, preserve) {
        var group = null;

        group = this.cache[groupName];

        if (group === undefined) {
            group = {};
            this.cache[groupName] = group;
        }

        group[id] = texture;

        texture.id = id;
        texture.group = groupName;
        texture.preserve = preserve;
        texture.usages = 0;
    }

    useTexture(id, groupName) {
        var group = null,
            texture = null;

        group = this.cache[groupName];

        if (group === undefined) {
            return null;
        }

        texture = group[id];

        if (texture === undefined) {
            return null;
        }

        texture.usages += 1;

        return texture;
    }

    getTextureGroup(groupName) {
        var group = null;

        group = this.cache[groupName];

        if (group === undefined) {
            return null;
        }

        return group;
    }

    discardTexture(texture) {
        // var group = null;
        // texture.usages -= 1;
        // if (texture.preserve === true) {
        //     return;
        // }
        // if (texture.usages < 1) {
        //     group = this.cache[texture.group];
        //     if (group === undefined) {
        //         return;
        //     }
        //     delete group[texture.id];
        //     if (Object.keys(group).length === 0) {
        //         this.cache[texture.group] = undefined;
        //         texture.destroy(true);
        //     } else {
        //         //texture.destroy(false);
        //     }
        // }
    }
}
