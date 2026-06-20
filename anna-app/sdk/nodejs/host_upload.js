"use strict";

const crypto = require("node:crypto");

class HostUploadClient {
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

  uploadInline(opts) {
    const { filename, mimeType, content, timeoutMs = 120_000 } = opts;
    const buf = Buffer.isBuffer(content) ? content : Buffer.from(content);
    const params = {
      mode: "inline",
      filename,
      mime_type: mimeType,
      content_b64: buf.toString("base64"),
    };
    return this._call("host/uploadFile", params, timeoutMs);
  }

  negotiate(opts) {
    const { filename, mimeType, sizeBytes, timeoutMs = 60_000 } = opts;
    return this._call("host/uploadFile", {
      mode: "negotiate",
      filename,
      mime_type: mimeType,
      size_bytes: sizeBytes,
    }, timeoutMs);
  }

  confirm(opts) {
    const { r2Key, timeoutMs = 30_000 } = opts;
    return this._call("host/uploadFile", { mode: "confirm", r2_key: r2Key }, timeoutMs);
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
        this._writeFrame({ jsonrpc: "2.0", id: reqId, method, params });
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

module.exports = { HostUploadClient };
