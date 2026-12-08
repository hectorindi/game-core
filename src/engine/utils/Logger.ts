
export class Logger {
    private static _instance: Logger = new Logger();
    private logGeneric: boolean;
    private logMessage: boolean;
    private logError: boolean;
    private logWarning: boolean;
    private logMethod: string;

    constructor() {
        this.logGeneric = true;
        this.logMessage = true;
        this.logError = true;
        this.logWarning = true;
        this.logMethod = this.LOG_METHOD_CONSOLE;
        if (!Logger._instance) {
            Logger._instance = this;
        }
        return Logger._instance;
    }
    /**
     *  @returns {String}
     */
    get LOG_METHOD_CONSOLE(): string {
        return "console";
    }
    /**
     *  @returns {String}
     */
    get LOG_METHOD_ALERT(): string {
        return "alert";
    }

    /**
     *
     * @param {Object} object
     * @param {String} object.method Set to "console" or "alert"
     * @param {Object} object.log
     * @param {Boolean} object.log.generic
     * @param {Boolean} object.log.message
     * @param {Boolean} object.log.error
     * @param {Boolean} object.log.warning
     */
    public static configure(object: any) {
        if (object.method !== undefined) {
            Logger._instance.logMethod = object.method;
        }
        if (object.log === undefined)
            return;
        if (object.log.generic !== undefined) {
            Logger._instance.logGeneric = object.log.generic;
        }
        if (object.log.message !== undefined) {
            Logger._instance.logMessage = object.log.message;
        }
        if (object.log.error !== undefined) {
            Logger._instance.logError = object.log.error;
        }
        if (object.log.warning !== undefined) {
            Logger._instance.logWarning = object.log.warning;
        }
    }

    /**
     *
     * @param {String} msg
     */
    public static error(msg: string) {
        if (Logger._instance.logError === true) {
            this.log("[error] " + msg, true, console.error);
        }
    }

    /**
     *
     * @param {String} msg
     */
    public static warn(msg: string) {
        if (Logger._instance.logWarning === true) {
            this.log("[warning] " + msg, true, console.warn);
        }
    }

    /**
     *
     * @param {String} connectionId
     * @param {String} msg
     */
    public static message(connectionId: string, msg: string) {
        if (Logger._instance.logMessage === true) {
            this.log("[connection " + connectionId + "] " + msg, true);
        }
    }

    /**
     *
     * @param {String} msg
     * @param {Boolean} force
     */
    public static log(msg: string, force?: boolean, consoleFunc: Function = console.log) {
        if (force === true || Logger._instance.logGeneric === true) {
            switch(Logger._instance.logMethod)
            {
                case Logger._instance.LOG_METHOD_CONSOLE:
                    consoleFunc(new Date().toISOString() + " " + msg);
                    break;

                case Logger._instance.LOG_METHOD_ALERT:
                    alert(msg);
                    break;

                default:
                    throw new Error("Unsupported log method");
            }
        }
    }
}