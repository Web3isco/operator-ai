"use strict";

const crypto = require("node:crypto");

class ImageClient {
  constructor(opts = {}) {
    this._writeFrame =
      opts.writeFrame ||
      ((msg) => {
        process.stdout.write(JSON.stringify(msg) + "\n");
      });
    this._pending = new Map();
    this._disabledReason = null;
  }

  disable(reason) {
    this._disabledReason = reason;
  }

  generate(opts) {
    const { prompt, n = 1, size, timeoutMs = 120_000 } = opts;
    const params = { prompt, n: Number(n) };
    if (size) params.size = size;
    return this._call("image/generate", params, timeoutMs);
  }

  edit(opts) {
    const { image_url, prompt, n = 1, size, timeoutMs = 120_000 } = opts;
    const params = { image_url, prompt, n: Number(n) };
    if (size) params.size = size;
    return this._call("image/edit", params, timeoutMs);
  }

  _call(method, params, timeoutMs) {
    if (this._disabledReason) {
      return Promise.reject(new Error(this._disabledReason));
    }
    const reqId = crypto.randomUUID();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (this._pending.delete(reqId)) {
          reject(new Error(`${method} timed out after ${timeoutMs}ms`));
        }
      }, timeoutMs);
      this._pending.set(reqId, { resolve, reject, timer });
      try {
        this._writeFrame({
          jsonrpc: "2.0",
          id: reqId,
          method,
          params,
        });
      } catch (err) {
        clearTimeout(timer);
        this._pending.delete(reqId);
        reject(err);
      }
    });
  }

  dispatchResponse(msg) {
    if (!msg || typeof msg !== "object" || "method" in msg) return false;
    const id = msg.id;
    if (id == null) return false;
    const pending = this._pending.get(id);
    if (!pending) return false;
    this._pending.delete(id);
    clearTimeout(pending.timer);
    if (msg.error) {
      pending.reject(new Error(msg.error.message || "unknown error"));
    } else {
      pending.resolve(msg.result || {});
    }
    return true;
  }
}

module.exports = { ImageClient };
