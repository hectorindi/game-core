import {PixiDisplayObject} from "./PixiDisplayObject"
export class PixiContainerObject extends PixiDisplayObject {
   
    constructor(public readonly id: string) {
        super(id);
    }
}