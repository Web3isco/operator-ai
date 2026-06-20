"use strict";

const crypto = require("node:crypto");

class _BaseRpcClient {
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

class StorageClient extends _BaseRpcClient {
  get(key, opts = {}) {
    const { scope = "app", timeoutMs = 30_000 } = opts;
    return this._call("storage/get", { key, scope }, timeoutMs);
  }

  set(key, value, opts = {}) {
    const { scope = "app", timeoutMs = 30_000 } = opts;
    const params = { key, value, scope };
    return this._call("storage/set", params, timeoutMs);
  }

  delete(key, opts = {}) {
    const { scope = "app", timeoutMs = 30_000 } = opts;
    return this._call("storage/delete", { key, scope }, timeoutMs);
  }

  list(opts = {}) {
    const { scope = "app", timeoutMs = 30_000 } = opts;
    return this._call("storage/list", { scope }, timeoutMs);
  }
}

class FilesClient extends _BaseRpcClient {
  uploadBegin(opts) {
    const { path, timeoutMs = 60_000 } = opts;
    return this._call("files/upload_begin", { path }, timeoutMs);
  }

  uploadComplete(opts) {
    const { path, timeoutMs = 60_000 } = opts;
    return this._call("files/upload_complete", { path }, timeoutMs);
  }

  downloadUrl(opts) {
    const { path, timeoutMs = 30_000 } = opts;
    return this._call("files/download_url", { path }, timeoutMs);
  }

  list(opts = {}) {
    const { timeoutMs = 30_000 } = opts;
    return this._call("files/list", {}, timeoutMs);
  }

  delete(opts) {
    const { path, timeoutMs = 30_000 } = opts;
    return this._call("files/delete", { path }, timeoutMs);
  }
}

function makeResponseRouter(...clients) {
  return (msg) => {
    for (const c of clients) {
      if (c.dispatchResponse(msg)) return true;
    }
    return false;
  };
}

module.exports = {
  StorageClient,
  FilesClient,
  makeResponseRouter,
};
