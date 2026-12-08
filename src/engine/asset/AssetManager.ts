/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/

"use strict";
/**
 * @classdesc Asset Manager
 * @constructs AssetManager
 * @memberOf module:Titan
 */
export class AssetManager {
    private groups;
    private urlVariables;

    constructor() {
        this.groups = [];
        this.urlVariables = {};
    }

    /**
     * Each asset JSON file must define a group for which the individual assets are assigned this function returns a specified group for use in the game
     * @param {String} groupName
     * @param {Boolean} create
     * @returns {Object} Containing group name and and array of assets
     */
    getAssetGroup(groupName: string, create:boolean = false) {
        var i = 0,
            current = null,
            group = null;

        if (create === undefined) {
            create = false;
        }

        for (i = 0; i < this.groups.length; i = i + 1) {
            current = this.groups[i];
            if (current.name === groupName) {
                return current;
            }
        }
        if (create === false) {
            return null;
        } else {
            group = {
                name: groupName,
                assets: [],
            };

            this.groups.push(group);
            return group;
        }
    }
    /**
     * returns number of assets in a group -1 if the group does not exist
     * @param {String} groupName
     * @returns {Number}
     */
    getAssetGroupSize(groupName) {
        var group = this.getAssetGroup(groupName);

        if (group !== null) {
            return group.assets.length;
        } else {
            return -1;
        }
    }

    /**
     * Removes the specified group from the group array and removes all assets within that group
     * @param {String} groupName
     */
    discardAssetGroup(groupName) {
        var i = 0,
            current = null;

        for (i = 0; i < this.groups.length; i = i + 1) {
            current = this.groups[i];
            if (current.name === groupName) {
                this.groups.splice(i, 1);
                current.assets.length = 0; //Faster than shift
                /*while(current.assets.length > 0) {
                    current.assets.shift();
                }*/
                break;
            }
        }
    }

    /**
     *
     * @param {String} id
     * @param {String} groupName
     * @returns {Image | module:Titan.TextAsset | module:Titan.Atlas | module:Titan.FrameSequence | module:Titan.SpriteSheet | null}
     */
    getAsset(id, groupName) {
        var group = null,
            asset = null,
            i = 0;

        group = this.getAssetGroup(groupName);

        if (group !== null) {
            for (i = 0; i < group.assets.length; i = i + 1) {
                asset = group.assets[i];
                if (asset.id === id) {
                    return asset;
                }
            }
        }

        return null;
    }
}
