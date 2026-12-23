"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.expandedPublications = void 0;
const cpp_1 = require("./cpp");
const python_1 = require("./python");
const web_1 = require("./web");
const design_1 = require("./design");
const sql_1 = require("./sql");
const marketing_1 = require("./marketing");
const networks_1 = require("./networks");
const cyber_1 = require("./cyber");
const dsa_1 = require("./dsa");
const prompt_1 = require("./prompt");
const pm_1 = require("./pm");
const physics_1 = require("./physics");
const chemistry_1 = require("./chemistry");
function release(courseId, version, salt, answers) {
    return {
        id: courseId + "-v" + version,
        courseId,
        privateRevision: "PEERSWAP_PRIVATE_VERIFIED_RUBRIC_" + salt,
        activities: Object.entries(answers).map(([lessonId, answer]) => {
            const id = lessonId + "-check";
            return {
                id,
                version: id + "-v1",
                lessonRevision: lessonId + "-v1",
                evaluator: id + "-eval-v1",
                required: true,
                rubric: { kind: "single", options: ["a", "b", "c"], expected: [answer] },
            };
        }),
    };
}
exports.expandedPublications = [
    release("cpp-fundamentals", 2, "0BD0F4EC858E41C08AF8657723316451", cpp_1.cppAnswers),
    release("python-fundamentals", 1, "C667D60DB53F4938B0F814FE0DB5934D", python_1.pythonAnswers),
    release("web-fundamentals", 1, "5CB77AC9ACAE48ADB3370F9B9019B794", web_1.webAnswers),
    release("interface-fundamentals", 2, "BA1A2621DC314242A94945FDDB963C44", design_1.designAnswers),
    release("sql-fundamentals", 1, "0D0BA5F8FA48479BB235D5A17F2CED29", sql_1.sqlAnswers),
    release("marketing-fundamentals", 1, "F49BC0D4C81E4B5BBBDEA583F2AD6333", marketing_1.marketingAnswers),
    release("networks-fundamentals", 2, "C4D2F2F79DF045F27E62DAFACF7D8B97", networks_1.networksAnswers),
    release("cyber-fundamentals", 1, "39A6234BDC1176C685AE77E0303044BC", cyber_1.cyberAnswers),
    release("dsa-fundamentals", 1, "EC58A0383884A6D28D450F08881BD755", dsa_1.dsaAnswers),
    release("prompt-fundamentals", 1, "A33458D8308F1F52FFD025909E5F6E60", prompt_1.promptAnswers),
    release("pm-fundamentals", 1, "4A410E5B69885A107186CDFF1C5C874D", pm_1.pmAnswers),
    release("physics-fundamentals", 1, "B2EC532E2D57F3CEE4B10B45AACEE828", physics_1.physicsAnswers),
    release("chemistry-fundamentals", 1, "5A98A18FAB5930A395008E94B20ADE44", chemistry_1.chemistryAnswers),
];
//# sourceMappingURL=index.js.map