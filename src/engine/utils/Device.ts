
export class Device {
    constructor() {
    }
        /**
     *
     * @returns {String | null}
     */
    getHiddenProp() {
        var prefixes = ["webkit", "moz", "ms", "o"];

        // if 'hidden' is natively supported just return it
        if ("hidden" in document) return "hidden";

        // otherwise loop over all the known prefixes until we find one
        for (var i = 0; i < prefixes.length; i++) {
            if (prefixes[i] + "Hidden" in document) return prefixes[i] + "Hidden";
        }

        // otherwise it's not supported
        return null;
    }
    /**
     *
     * @returns {RegExp}
     */
    public static isSafariBrowser() {
        var isSafari =
            this.isFirefoxBrowser() === false &&
            this.isChromeBrowser() === false &&
            /Safari/i.test(navigator.userAgent) === true;
        return isSafari;
    }
    /**
     *
     * @returns {RegExp}
     */
    public static isChromeBrowser() {
        if (this.isIOSMobile() === false && this.isIPad() === false) {
            return /Chrome/i.test(navigator.userAgent);
        } else {
            return /CriOS/i.test(navigator.userAgent);
        }
    }
    /**
     *
     * @returns {RegExp}
     */
    public static isIEBrowser() {
        return /MSIE/i.test(navigator.userAgent);
    }
    /**
     *
     * @returns {RegExp}
     */
    public static isIE11Browser() {
        return /Trident/i.test(navigator.userAgent);
    }
    /**
     *
     * @returns {RegExp}
     */
    public static isFirefoxBrowser() {
        if (this.isIOSMobile() === false && this.isIPad() === false) {
            return /Firefox/i.test(navigator.userAgent);
        } else {
            return /FxiOS/i.test(navigator.userAgent);
        }
    }
    /**
     *
     * @returns {RegExp}
     */
    public static isOperaBrowser() {
        return /OPR/i.test(navigator.userAgent);
    }
    /**
     *
     * @returns {Boolean}
     */
    /* MOBILE DEVICES */
    public static isAndroidMobile() {
        return /Android/i.test(navigator.userAgent) === true && /Mobile/i.test(navigator.userAgent) === true;
    }
    /**
     *
     * @returns {RegExp}
     */
    public static isIOSMobile() {
        return /iPhone|iPod/i.test(navigator.userAgent);
    }
    /**
     *
     * @returns {RegExp}
     */
    public static isIOS7Mobile() {
        return /(?:OS\s*[7]+_\d+(?:_\d+)?\s*)/i.test(navigator.userAgent);
    }
    /**
     *
     * @returns {RegExp}
     */
    public static isIOS8Mobile() {
        return /(?:OS\s*[8]+_\d+(?:_\d+)?\s*)/i.test(navigator.userAgent);
    }
    /**
     *
     * @returns {RegExp}
     */
    public static isIOS9Mobile() {
        return /(?:OS\s*[9]+_\d+(?:_\d+)?\s*)/i.test(navigator.userAgent);
    }
    /**
     *
     * @returns {RegExp}
     */
    public static isBlackBerry() {
        return /BlackBerry/i.test(navigator.userAgent);
    }
    /**
     *
     * @returns {RegExp}
     */
    public static isOperaMobile() {
        return /Opera Mini/i.test(navigator.userAgent);
    }
    /**
     *
     * @returns {RegExp}
     */
    public static isWindowsMobile() {
        return /IEMobile/i.test(navigator.userAgent);
    }
    /**
     *
     * @returns {Boolean}
     */
    public static isMobile() {
        return (
            this.isAndroidMobile() === true ||
            this.isIOSMobile() === true ||
            this.isBlackBerry() === true ||
            this.isOperaMobile() === true ||
            this.isWindowsMobile() === true
        );
    }
    /**
     *
     * @returns {RegExp}
     */
    /* Tablet DEVICES */
    public static isIPad() {
        return /iPad/i.test(navigator.userAgent);
    }
    /**
     *
     * @returns {Boolean}
     */
    public static isAndroidTablet() {
        return /Android/i.test(navigator.userAgent) === true && /Mobile/i.test(navigator.userAgent) === false;
    }
    /**
     *
     * @returns {Boolean}
     */
    public static isWindowsTablet() {
        return /Windows/i.test(navigator.userAgent) === true && /Touch|Tablet/i.test(navigator.userAgent) === true;
    }
    /**
     *
     * @returns {Boolean}
     */
    public static isTablet() {
        return this.isIPad() === true || this.isAndroidTablet() === true || this.isWindowsTablet() === true;
    }
    /**
     *
     * @returns {Boolean}
     */
    public static isHandheld() {
        return this.isTablet() || this.isMobile();
    }
    /**
     *
     * @returns {Boolean}
     */
    public static isWebAudioAPISupported() {
        return window.webkitAudioContext !== undefined || window.AudioContext !== undefined;
    }
    /**
     *
     * @returns {Boolean}
     */
    public static isHTML5AudioSupported() {
        return window.Audio !== undefined;
    }
    /**
     *
     * @returns {Boolean}
     */
    public static isMP3Supported() {
        var a = new Audio();
        return !!(a.canPlayType && a.canPlayType("audio/mpeg;").replace(/no/, ""));
    }
}