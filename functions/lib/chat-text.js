"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CHAT_INTRO_MAX_BYTES = exports.CHAT_INTRO_MAX_POINTS = void 0;
exports.normalizeChatIntroduction = normalizeChatIntroduction;
exports.normalizePrivateMessage = normalizePrivateMessage;
/** Pure shared client/server validation. No Firebase, Node or HTML rendering dependencies. */
exports.CHAT_INTRO_MAX_POINTS = 1000;
exports.CHAT_INTRO_MAX_BYTES = 4096;
function normalizeChatIntroduction(value) {
    return normalizeText(value, true);
}
function normalizePrivateMessage(value) {
    return normalizeText(value, false);
}
function normalizeText(value, intro) {
    if (typeof value !== "string")
        throw new Error(intro ? "Tanishtiruv xabarini kiriting." : "Xabarni kiriting.");
    // Reject malformed UTF-16 instead of silently replacing it during UTF-8 encoding.
    if (/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/u.test(value)) {
        throw new Error("Xabardagi belgilar noto‘g‘ri.");
    }
    const text = value.replace(/\r\n?/g, "\n").normalize("NFC").trim();
    if (!text)
        throw new Error(intro ? "Tanishtiruv xabari bo‘sh bo‘lmasligi kerak." : "Xabar bo‘sh bo‘lmasligi kerak.");
    if ([...text].length > (intro ? exports.CHAT_INTRO_MAX_POINTS : 4000) ||
        new TextEncoder().encode(text).length > (intro ? exports.CHAT_INTRO_MAX_BYTES : 16384)) {
        throw new Error(intro
            ? "Tanishtiruv xabari 1000 belgidan yoki 4 KiB hajmdan oshmasligi kerak."
            : "Xabar 4000 belgidan yoki 16 KiB hajmdan oshmasligi kerak.");
    }
    return text;
}
//# sourceMappingURL=chat-text.js.map