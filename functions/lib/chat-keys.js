"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatPairKey = exports.hash = void 0;
const node_crypto_1 = require("node:crypto");
const hash = (value) => (0, node_crypto_1.createHash)("sha256").update(JSON.stringify(value)).digest("hex");
exports.hash = hash;
const chatPairKey = (a, b) => (0, exports.hash)([a, b].sort());
exports.chatPairKey = chatPairKey;
//# sourceMappingURL=chat-keys.js.map