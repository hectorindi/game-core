
export class Misc {
    private static _instance: Misc;
    
    constructor() {
        
        if (!Misc._instance) {
            Misc._instance = this;
        }
        return Misc._instance;
    }

    /**
     *
     * @param {String} str
     * @param {Hashmap[]} props
     * @returns {String}
     */
    public static substitute(str: string, props: any) {
        var result = '';
        if (str == null)
        {
            return result;
        }

        for (var key in props) {
            str = str.replace("$(" + key + ")", props[key]);
        }

        result = str.replace(/\$\(\w+\)/g, "");
        //\$\(\w+\)

        return result;
    }
}