/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/

import { Engine, Utils } from "../../game-core-export";

/**
 * @classdesc Developer
 * @constructs Developer
 * @memberOf module:Prime
 */
export class Developer {
    constructor() {
        (Window as any).Developer = this;
    }

    process(command) {
        var components = this.preProcessCommand(command);
        if (components.length === 0) {
            return;
        }
        switch (components[0]) {
            case "get":
                this.processGetCommand(components);
                break;
            case "set":
                this.processSetCommand(components);
                break;
            case "print":
                this.processPrintCommand(components);
                break;
            default:
                break;
        }
    }
    /**
     *
     * @param {String} command
     * @returns {String[]}
     */
    preProcessCommand(command) {
        var components = command.split(" "),
            i = 0,
            current = null,
            next = null,
            processed = [],
            openChar = null,
            index = 0,
            sub = null;
        while (components.length > 0) {
            if (openChar === null) {
                current = components.shift();
                if (current.search("'") === 0) {
                    openChar = "'";
                    components.unshift(current.substring(1));
                    current = openChar;
                } else if (current.search('"') === 0) {
                    openChar = '"';
                    components.unshift(current.substring(1));
                    current = openChar;
                } else {
                    processed.push(current);
                }
            } else {
                next = components.shift();
                index = next.search(openChar);
                if (index !== -1) {
                    if (index !== next.length - 1) {
                        sub = next.split(openChar, 2);
                        next = sub[0] + openChar;
                        components.unshift(sub[1]);
                    }
                    openChar = null;
                    current += " ";
                    current += next;
                    processed.push(current);
                } else {
                    current += " ";
                    current += next;
                }
            }
        }
        return processed;
    }
    /**
     *
     * @param {Object} object
     * @param {String} property
     * @returns {@arr;evaluated|console_L6.Console.evaluateProperty.evaluated}
     */
    evaluateProperty(object, property) {
        var components = property.split("."),
            evaluated = object,
            current = null;
        while (components.length > 0) {
            current = components.shift();
            evaluated = evaluated[current];
            if (evaluated === undefined) {
                break;
            }
        }
        return evaluated;
    }
    /**
     *
     * @param {Object} object
     * @param {String} property
     * @param {Number} value
     * @returns {Boolean}
     */
    setProperty(object, property, value) {
        var components = property.split("."),
            evaluated = object,
            current = null;
        while (components.length > 1) {
            current = components.shift();
            evaluated = evaluated[current];
            if (evaluated === undefined) {
                break;
            }
        }

        if (evaluated === undefined) {
            return false;
        } else {
            if (evaluated[components[0]] !== undefined) {
                evaluated[components[0]] = value;
                return true;
            } else {
                return false;
            }
        }
    }
    /**
     *
     * @param {Array} command
     */
    processGetCommand(command) {
        var object = null,
            property = null;
        if (command.length < 3) {
            Utils.Logger.log("get syntax: get objectId property");
        } else {
            object = Engine.getInstance().stageManager.getObjectById(command[1]);
            if (object === null) {
                Utils.Logger.log("unable to locate object with id: " + command[1]);
            } else {
                property = this.evaluateProperty(object, command[2]);
                if (property === undefined) {
                    Utils.Logger.log(
                        "failed to evaluate property: " + command[2] + " on object with id: " + command[1]
                    );
                } else {
                    Utils.Logger.log(property);
                }
            }
        }
    }
    /**
     *
     * @param {Array} command
     */
    processSetCommand(command) {
        var object = null;
        if (command.length < 4) {
            Utils.Logger.log("set syntax: set objectId property value");
        } else {
            object = Engine.getInstance().stageManager.getObjectById(command[1]);
            if (object === null) {
                Utils.Logger.log("unable to locate object with id: " + command[1]);
            } else {
                if (this.setProperty(object, command[2], eval(command[3])) === false) {
                    Utils.Logger.log("failed to set property: " + command[2] + " on object with id: " + command[1]);
                } else {
                    if (object.createImage !== undefined) {
                        object.createImage();
                    }
                }
            }
        }
    }
    /**
     *
     * @param {Array} command
     */
    processPrintCommand(command) {
        let object = null,
            index : any = 0,
            property = null;
        if (command.length < 2) {
            Utils.Logger.log("print syntax: print objectId");
        } else {
            object = Engine.getInstance().stageManager.getObjectById(command[1]);
            if (object === null) {
                Utils.Logger.log("unable to locate object with id: " + command[1]);
            } else {
                for (index in object) {
                    property = object[index];
                    if (typeof property !== "function") {
                        Utils.Logger.log(index + " " + property);
                    }
                }
            }
        }
    }

    getCore() {
        return Engine;
    }
}
