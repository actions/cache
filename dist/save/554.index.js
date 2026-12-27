export const id = 554;
export const ids = [554];
export const modules = {

/***/ 7554:
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {


// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  saveRun: () => (/* binding */ saveRun)
});

// UNUSED EXPORTS: saveImpl, saveOnlyRun

// EXTERNAL MODULE: ./node_modules/@actions/cache/lib/cache.js + 306 modules
var cache = __webpack_require__(6203);
// EXTERNAL MODULE: ./node_modules/@actions/core/lib/core.js + 7 modules
var lib_core = __webpack_require__(3838);
// EXTERNAL MODULE: ./src/constants.ts
var constants = __webpack_require__(7242);
;// CONCATENATED MODULE: ./src/stateProvider.ts


class StateProviderBase {
    getCacheState() {
        const cacheKey = this.getState(constants/* State */.Uw.CacheMatchedKey);
        if (cacheKey) {
            lib_core/* debug */.Yz(`Cache state/key: ${cacheKey}`);
            return cacheKey;
        }
        return undefined;
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
    setState = (key, value) => { };
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    getState = (key) => "";
}
class StateProvider extends StateProviderBase {
    setState = lib_core/* saveState */.LZ;
    getState = lib_core/* getState */.Gu;
}
class stateProvider_NullStateProvider extends (/* unused pure expression or super */ null && (StateProviderBase)) {
    stateToOutputMap = new Map([
        [State.CacheMatchedKey, Outputs.CacheMatchedKey],
        [State.CachePrimaryKey, Outputs.CachePrimaryKey]
    ]);
    setState = (key, value) => {
        core.setOutput(this.stateToOutputMap.get(key), value);
    };
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    getState = (key) => "";
}

// EXTERNAL MODULE: ./src/utils/keyMatch.ts
var keyMatch = __webpack_require__(2409);
;// CONCATENATED MODULE: ./src/utils/actionUtils.ts




function isGhes() {
    const ghUrl = new URL(process.env["GITHUB_SERVER_URL"] || "https://github.com");
    const hostname = ghUrl.hostname.trimEnd().toUpperCase();
    const isGitHubHost = hostname === "GITHUB.COM";
    const isGitHubEnterpriseCloudHost = hostname.endsWith(".GHE.COM");
    const isLocalHost = hostname.endsWith(".LOCALHOST");
    return !isGitHubHost && !isGitHubEnterpriseCloudHost && !isLocalHost;
}
function logWarning(message) {
    const warningPrefix = "[warning]";
    lib_core/* info */.pq(`${warningPrefix}${message}`);
}
// Cache token authorized for all events that are tied to a ref
// See GitHub Context https://help.github.com/actions/automating-your-workflow-with-github-actions/contexts-and-expression-syntax-for-github-actions#github-context
function isValidEvent() {
    return constants/* RefKey */.tm in process.env && Boolean(process.env[constants/* RefKey */.tm]);
}
function getInputAsArray(name, options) {
    return lib_core/* getInput */.V4(name, options)
        .split("\n")
        .map(s => s.replace(/^!\s+/, "!").trim())
        .filter(x => x !== "");
}
function getInputAsInt(name, options) {
    const value = parseInt(lib_core/* getInput */.V4(name, options));
    if (isNaN(value) || value < 0) {
        return undefined;
    }
    return value;
}
function getInputAsBool(name, options) {
    const result = lib_core/* getInput */.V4(name, options);
    return result.toLowerCase() === "true";
}
function isCacheFeatureAvailable() {
    if (cache/* isFeatureAvailable */.w3()) {
        return true;
    }
    if (isGhes()) {
        logWarning(`Cache action is only supported on GHES version >= 3.5. If you are on version >=3.5 Please check with GHES admin if Actions cache service is enabled or not.
Otherwise please upgrade to GHES version >= 3.5 and If you are also using Github Connect, please unretire the actions/cache namespace before upgrade (see https://docs.github.com/en/enterprise-server@3.5/admin/github-actions/managing-access-to-actions-from-githubcom/enabling-automatic-access-to-githubcom-actions-using-github-connect#automatic-retirement-of-namespaces-for-actions-accessed-on-githubcom)`);
        return false;
    }
    logWarning("An internal error has occurred in cache backend. Please check https://www.githubstatus.com/ for any ongoing issue in actions.");
    return false;
}

;// CONCATENATED MODULE: ./src/saveImpl.ts





// Catch and log any unhandled exceptions.  These exceptions can leak out of the uploadChunk method in
// @actions/toolkit when a failed upload closes the file descriptor causing any in-process reads to
// throw an uncaught exception.  Instead of failing this action, just warn.
process.on("uncaughtException", e => logWarning(e.message));
async function saveImpl(stateProvider) {
    let cacheId = -1;
    try {
        if (!isCacheFeatureAvailable()) {
            return;
        }
        if (!isValidEvent()) {
            logWarning(`Event Validation Error: The event type ${process.env[constants/* Events */.sV.Key]} is not supported because it's not tied to a branch or tag ref.`);
            return;
        }
        // If restore has stored a primary key in state, reuse that
        // Else re-evaluate from inputs
        const primaryKey = stateProvider.getState(constants/* State */.Uw.CachePrimaryKey) ||
            lib_core/* getInput */.V4(constants/* Inputs */.G0.Key);
        if (!primaryKey) {
            logWarning(`Key is not specified.`);
            return;
        }
        // If matched restore key is same as primary key, then do not save cache
        // NO-OP in case of SaveOnly action
        const restoredKey = stateProvider.getCacheState();
        if (keyMatch/* isExactKeyMatch */.o(primaryKey, restoredKey)) {
            lib_core/* info */.pq(`Cache hit occurred on the primary key ${primaryKey}, not saving cache.`);
            return;
        }
        const cachePaths = getInputAsArray(constants/* Inputs */.G0.Path, {
            required: true
        });
        const enableCrossOsArchive = getInputAsBool(constants/* Inputs */.G0.EnableCrossOsArchive);
        cacheId = await cache/* saveCache */.Io(cachePaths, primaryKey, { uploadChunkSize: getInputAsInt(constants/* Inputs */.G0.UploadChunkSize) }, enableCrossOsArchive);
        if (cacheId != -1) {
            lib_core/* info */.pq(`Cache saved with key: ${primaryKey}`);
        }
    }
    catch (error) {
        logWarning(error.message);
    }
    return cacheId;
}
async function saveOnlyRun(earlyExit) {
    try {
        const cacheId = await saveImpl(new NullStateProvider());
        if (cacheId === -1) {
            // The toolkit's saveCache already logs the underlying reason at
            // the appropriate severity (warning for most failures, info for
            // benign concurrency races, error for 5xx). Avoid emitting a
            // generic warning here that would duplicate or mask that signal.
            core.debug(`Cache was not saved.`);
        }
    }
    catch (err) {
        console.error(err);
        if (earlyExit) {
            process.exit(1);
        }
    }
    // node will stay alive if any promises are not resolved,
    // which is a possibility if HTTP requests are dangling
    // due to retries or timeouts. We know that if we got here
    // that all promises that we care about have successfully
    // resolved, so simply exit with success.
    if (earlyExit) {
        process.exit(0);
    }
}
async function saveRun(earlyExit) {
    try {
        await saveImpl(new StateProvider());
    }
    catch (err) {
        console.error(err);
        if (earlyExit) {
            process.exit(1);
        }
    }
    // node will stay alive if any promises are not resolved,
    // which is a possibility if HTTP requests are dangling
    // due to retries or timeouts. We know that if we got here
    // that all promises that we care about have successfully
    // resolved, so simply exit with success.
    if (earlyExit) {
        process.exit(0);
    }
}


/***/ })

};
