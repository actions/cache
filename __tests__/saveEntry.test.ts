import {
    afterEach,
    beforeEach,
    describe,
    expect,
    jest,
    test
} from "@jest/globals";

const state: Record<string, string> = {};
let inputKey = "";

const info = jest.fn();
const saveRun = jest.fn(async () => {});

jest.unstable_mockModule("@actions/core", () => ({
    getState: (name: string) => state[name] ?? "",
    getInput: () => inputKey,
    info,
    debug: jest.fn()
}));
jest.unstable_mockModule("../src/saveImpl", () => ({ saveRun }));

// save.ts runs on import, so load a fresh copy per case.
async function runEntry(): Promise<void> {
    jest.resetModules();
    await import("../src/save");
    await new Promise(resolve => setTimeout(resolve, 50));
}

describe("save entrypoint", () => {
    let exit: jest.Spied<typeof process.exit>;

    beforeEach(() => {
        delete state.CACHE_KEY;
        delete state.CACHE_RESULT;
        inputKey = "";
        jest.clearAllMocks();
        exit = jest
            .spyOn(process, "exit")
            .mockImplementation((() => undefined) as never);
    });

    afterEach(() => {
        exit.mockRestore();
    });

    test.each([
        ["identical keys", "linux-abc", "linux-abc"],
        ["case-only difference", "Linux-ABC", "linux-abc"]
    ])("exits without loading saveImpl: %s", async (_, key, matched) => {
        state.CACHE_KEY = key;
        state.CACHE_RESULT = matched;
        await runEntry();
        expect(exit).toHaveBeenCalledWith(0);
        expect(saveRun).not.toHaveBeenCalled();
        expect(info).toHaveBeenCalledWith(
            `Cache hit occurred on the primary key ${key}, not saving cache.`
        );
    });

    test.each([
        ["partial hit", "linux-abc", "linux-"],
        ["cache miss", "linux-abc", ""],
        ["no key at all", "", ""]
    ])("delegates to saveRun: %s", async (_, key, matched) => {
        state.CACHE_KEY = key;
        state.CACHE_RESULT = matched;
        await runEntry();
        expect(saveRun).toHaveBeenCalledWith(true);
        expect(exit).not.toHaveBeenCalled();
    });

    test("falls back to the key input", async () => {
        inputKey = "k";
        state.CACHE_RESULT = "k";
        await runEntry();
        expect(exit).toHaveBeenCalledWith(0);
        expect(saveRun).not.toHaveBeenCalled();
    });
});
