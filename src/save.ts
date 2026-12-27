import * as core from "@actions/core";

import { Inputs, State } from "./constants";
import { isExactKeyMatch } from "./utils/keyMatch";

export async function main(): Promise<void> {
    const primaryKey =
        core.getState(State.CachePrimaryKey) || core.getInput(Inputs.Key);
    const restoredKey = core.getState(State.CacheMatchedKey);

    // Exact hit on the primary key: nothing will be saved, so exit before
    // loading the cache and storage SDKs.
    if (primaryKey && isExactKeyMatch(primaryKey, restoredKey)) {
        core.debug(`Cache state/key: ${restoredKey}`);
        core.info(
            `Cache hit occurred on the primary key ${primaryKey}, not saving cache.`
        );
        return process.exit(0);
    }

    const { saveRun } = await import("./saveImpl");
    await saveRun(true);
}

main();
