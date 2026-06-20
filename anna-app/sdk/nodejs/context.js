class InvokeContext {
  constructor({
    invokeId = null,
    pluginName = null,
    deadlineMs = null,
    credentials = null,
    raw = null,
  } = {}) {
    this.invokeId = invokeId;
    this.pluginName = pluginName;
    this.deadlineMs = deadlineMs;
    this.credentials = credentials;
    this.raw = raw;
    Object.freeze(this);
  }

  static fromParams(params) {
    if (!params || typeof params !== "object") return new InvokeContext();
    const ctx =
      params.context && typeof params.context === "object" ? params.context : {};
    let deadlineInt = null;
    if (ctx.deadline_ms != null) {
      const n = Number(ctx.deadline_ms);
      if (Number.isFinite(n)) deadlineInt = Math.trunc(n);
    }
    const credentials =
      ctx.credentials && typeof ctx.credentials === "object"
        ? ctx.credentials
        : null;
    return new InvokeContext({
      invokeId: ctx.invoke_id ?? params.invoke_id ?? null,
      pluginName: ctx.plugin_name ?? null,
      deadlineMs: deadlineInt,
      credentials,
      raw: ctx && Object.keys(ctx).length > 0 ? ctx : null,
    });
  }

  remainingS() {
    if (this.deadlineMs == null) return Number.POSITIVE_INFINITY;
    return Math.max(0, this.deadlineMs / 1000 - Date.now() / 1000);
  }

  hasDeadline() {
    return this.deadlineMs != null;
  }

  expired() {
    return this.hasDeadline() && this.remainingS() <= 0;
  }
}

module.exports = { InvokeContext };
