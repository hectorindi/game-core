/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/

import { Engine, Utils } from "../../../game-core-export";
import { PixiStage } from "./PixiStage";
import { StageManager } from "./StageManager";

/**
 * @classdesc Stage Factory
 * @constructs StageFactory
 * @memberOf module:Titan
 */
export class StageFactory {
    private stageManager: StageManager;
    private components: Record<string, any[]> = {};
    private componentFiles: Array<Object>;
    private dependencies: Array<Object>;
    private classes: Array<Object>;

    constructor() {
        // class variables
        this.stageManager = null; // private StageManager
        this.components = {}; // private Array<Object>
        this.componentFiles = [];
        this.dependencies = []; // private Array<Object>
        this.classes = [];
    }

    /**
     *
     * @param {StageManager} stageManager
     */
    initialize(stageManager) {
        this.stageManager = stageManager;
    }

    /**
     *
     * @param {Object} component A JSON object
     * @param {String} filepath 
     */
    addComponent(component, filepath) {
        if (this.components[component.name] !== undefined) {
            this.components[component.name].push(component);
        } else {
            this.components[component.name] = [component];
        }
        this.componentFiles[component.name] = filepath;
    }

    /*
          [
              {
                  classname:classname,
                  classdef:class
              }
          ]
      */
    /**
     * @param {Array} classes
     */
    registerClasses(classes) {
        //this.classes
        /*if(classes.length > 0) {
                for(var i = 0; i < classes.length; i+=1) {
                    if(this.classes[classes[i].classname] === undefined) {
                        this.classes[classes[i].classname] = classes[i].classDef;
                    }
                }
            }*/

        if (classes.length > 0) {
            for (var i = 0; i < classes.length; i += 1) {
                const MODULE = classes[i];
                Utils.Logger.log("Registering classes from module: " + MODULE.name);
                this.registerClass(MODULE);
            }
        }
    }

    registerClass(classes) {
        var currentObject,
            prototest = Object.getPrototypeOf(new Object());
        for (currentObject in classes) {
            if (typeof classes[currentObject] !== "string") {
                //console.log(classes[currentObject].toString());
                if (typeof classes[currentObject] === "function") {
                    //if (/^\s*class\s+/.test(classes[currentObject].toString()) === true) {
                    if (this.classes[currentObject] !== undefined)
                    {
                        Utils.Logger.warn("Register class \"" + classes[currentObject].name + "\" detected conflict with previously registered class - OVERWRITING");
                    }
                    this.classes[currentObject] = classes[currentObject];
                    //}
                } else if (Object.getPrototypeOf(classes[currentObject]) === prototest) {
                    this.registerClass(classes[currentObject]);
                }
            }
        }
    }
    /**
     * @param {String} classname
     * @returns {class}
     */
    getClassDef(classname) {
        var classDef = this.classes[classname];
        return classDef !== undefined ? classDef : null;
    }

    getComponentFileByComponentName(componentName) {
        let filefath = this.componentFiles[componentName];
        return filefath !== undefined ? filefath : null;
    }

    /**
     * Gets the matching component file from the components array with best matches from tags array
     * @param {String} componentName
     * @param {Array} tags
     * @returns {Object | null} Returns the loaded component file (returns null if file not found)
     */
    getComponentByNameAndTags(componentName, tags) {
        var i = 0, // Number (int)
            x = 0,
            tag,
            searchtag,
            sortedArray = [],
            sortedObject,
            matched,
            current = this.components[componentName]; // Object; i++) {
        if (current !== undefined) {
            for (i = 0; i < current.length; i += 1) {
                sortedObject = { component: current[i], matched: 0, noMatch: 0 };
                for (tag in current[i].tags) {
                    matched = false;
                    for (searchtag in tags) {
                        if (tags[searchtag] === current[i].tags[tag]) {
                            sortedObject.matched += 1;
                            matched = true;
                        }
                    }
                    if (matched === false) {
                        sortedObject.noMatch += 1;
                    }
                }
                sortedArray.push(sortedObject);
            }
            sortedArray.sort(function (a, b) {
                if (a.matched > b.matched) {
                    return -1;
                } else if (a.matched < b.matched) {
                    return 1;
                } else {
                    if (a.noMatch < b.noMatch) {
                        return -1;
                    } else if (a.noMatch > b.noMatch) {
                        return 1;
                    } else {
                        return 0;
                    }
                }
            });
            return sortedArray[0].component;
        } else {
            return null;
        }
    }
    /**
     * Gets the matching component file from the components array
     * @param {String} componentName
     * @returns {Object | null} Returns the loaded component file (returns null if file not found)
     */
    getComponentByName(componentName) {
        var current = this.components[componentName]; // Object; i++) {
        if (current !== undefined) {
            return current[0];
        } else {
            return null;
        }
    }

    /**
     * Returns the correct layout component for an object.
     * If useSpecifiedLayout is valid, this named component will be used. If not, the default id + "Layout" will be used.
     * @param object The object that requires a layout component
     * @param event Linked to event "layoutChange"
     * @returns The component that matches the desired layout name
    */
    getComponentFromLayout(object, event)
    {
        var layoutName = object.useSpecifiedLayout ?
            object.useSpecifiedLayout :
            object.id + "Layout";

        var component = this.getComponentByNameAndTags(layoutName, [
            event.orientation,
            event.preference,
            event.deviceType]);

        if (component === null) {
            Utils.Logger.warn("Valid layout configuration not found for object: " + object.id);
            return null;
        }

        return component;
    }

    /**
     * Formats an object with a component, including all inherited components
     * @param {module:Titan.DisplayObject} object The object to be formatted
     * @param {String} componentName The name of the component to be applied to the object
     * @returns {null} Returns null if component not found
     */
    formatComponent(object, componentName) {
        var component = this.getComponentByName(componentName), // Object
            current = null, // Object
            inherited = [], // Array<Object>
            inheritedComponent = null; // Object

        if (component === null) {
            return null;
        }

        if (component.inherit !== undefined) {
            current = component;
            while (current.inherit !== null) {
                inheritedComponent = this.getComponentByName(current.inherit);
                if (inheritedComponent === null) {
                    break;
                }

                inherited.push(inheritedComponent);
                current = inheritedComponent;
                if (Engine.getInstance().isDeveloper) {
                    object._components.push(inheritedComponent);
                }
            }

            while (inherited.length > 0) {
                this.format(object, inherited.pop());
            }
        }

        this.format(object, component);
        if (Engine.getInstance().isDeveloper) {
            object._components.push(component);
        }
    }

    /**
     * Formats an object with a single component
     * @param {module:Titan.DisplayObject} object
     * @param {Object} desc
     */
    format(object, desc) {
        var i = 0, // Number (int)
            dependency = null, // Object
            currentChild = null, // Object
            child = null,
            layoutDesc; // instance of dependency type
        if (desc.class) {
            object.class = desc.class;
        }
        if (object.processFormatters !== undefined) {
            object.processFormatters(desc);
        } else {
            Utils.Logger.warn("object: " + object + " has no format function");
        }
        if (desc.children !== undefined) {
            for (i = 0; i < desc.children.length; i = i + 1) {
                currentChild = desc.children[i];
                if (currentChild.id === undefined) {
                    Utils.Logger.warn("object has no id property - skipping");
                } else if (currentChild.class === undefined) {
                    Utils.Logger.warn("object with id: " + currentChild.id + " has no class property - skipping");
                } else {
                    dependency = this.getClassDef(currentChild.class);
                    if (dependency === null) {
                        Utils.Logger.warn("dependency not loaded/registered: " + currentChild.class);
                    } else {
                        child = new dependency(currentChild.id);
                        object.addChild(child);
                        if (currentChild.group !== undefined) {
                            object.addToGroup(currentChild.group, child);
                        }
                        this.format(child, currentChild);
                        if (Engine.getInstance().isDeveloper) {
                            child._JSONFormatObject = currentChild;
                        }
                    }
                }
            }
        }

        if (desc.component !== undefined) {
            this.formatComponent(object, desc.component);
        }

        if (desc.layouts !== undefined && desc.layouts === true) {
            const LAYOUT_INFO =
            {
                orientation: Engine.getInstance().orientationHandler.orientator.currentOrientation,
                preference: Engine.getInstance().content.layoutPreference,
                deviceType: Engine.getInstance().content.deviceType
            }

            layoutDesc = this.getComponentFromLayout(object, LAYOUT_INFO);

            if (layoutDesc !== null) {
                this.format(object, layoutDesc);
            } else {
                Utils.Logger.warn("Layout configuration not found: " + object.id + "Layout");
            }
        }
    }

    /**
     *
     * @param {JSON} stageJSON
     * @param {String} filepath
     */
    createStage(stageJSON, filepath) {
        var stage = new PixiStage(stageJSON.id); // Stage
        stage.filepath = filepath;
        this.stageManager.addStage(stage);
        this.format(stage, stageJSON.stage);
        this.stageManager.initializeObject(stage);
        Engine.getInstance().handleOrientationChangeEvent();
    }
}
