window.__ModuleLoader__.load({ id: "mtm-canvas", factory: (require) => {
var module = { exports: {} }, exports = module.exports;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);

// src/snapshot.ts
var import_zod = require("zod");
var node = import_zod.z.object({
  id: import_zod.z.string(),
  label: import_zod.z.string(),
  x: import_zod.z.number(),
  y: import_zod.z.number()
});
var edge = import_zod.z.object({ source: import_zod.z.string(), target: import_zod.z.string() });
var snapshotSchema = import_zod.z.object({
  title: import_zod.z.string(),
  nodes: import_zod.z.array(node),
  edges: import_zod.z.array(edge)
}).refine(({ nodes, edges }) => {
  const ids = new Set(nodes.map((node2) => node2.id));
  return ids.size === nodes.length && edges.every((edge2) => ids.has(edge2.source) && ids.has(edge2.target));
}, { message: "The graph contains duplicate or missing nodes" });

// src/client/panel.tsx
var import_react = require("react");
var import_jsx_runtime = require("react/jsx-runtime");
function Graph({ snapshot }) {
  const arrow = (0, import_react.useId)();
  const { nodes, edges } = snapshot;
  if (!nodes.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "This canvas has no nodes." });
  const byId = new Map(nodes.map((node2) => [node2.id, node2]));
  const xs = nodes.map((node2) => node2.x);
  const ys = nodes.map((node2) => node2.y);
  const left = Math.min(...xs) - 88;
  const top = Math.min(...ys) - 52;
  const width = Math.max(...xs) - left + 88;
  const height = Math.max(...ys) - top + 52;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mtm-canvas-graph", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { viewBox: `${left} ${top} ${width} ${height}`, role: "img", "aria-label": `${snapshot.title} graph`, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("desc", { children: [
      nodes.map((node2) => node2.label).join(", "),
      ". ",
      edges.map((edge2) => `${byId.get(edge2.source).label} to ${byId.get(edge2.target).label}`).join(". ")
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("marker", { id: arrow, viewBox: "0 0 8 8", refX: "8", refY: "4", markerWidth: "6", markerHeight: "6", orient: "auto-start-reverse", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M0 0L8 4L0 8Z", fill: "currentColor" }) }) }),
    edges.map(({ source, target }, index) => {
      const start = byId.get(source);
      const end = byId.get(target);
      const direction = end.x >= start.x ? 1 : -1;
      const x1 = start.x + direction * 67;
      const x2 = end.x - direction * 67;
      const mid = (x1 + x2) / 2;
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { className: "mtm-canvas-edge", d: `M${x1} ${start.y} C${mid} ${start.y}, ${mid} ${end.y}, ${x2} ${end.y}`, markerEnd: `url(#${arrow})` }, index);
    }),
    nodes.map((node2) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { transform: `translate(${node2.x} ${node2.y})`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { className: "mtm-canvas-node", x: "-65", y: "-20", width: "130", height: "40", rx: "9" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", { textAnchor: "middle", dominantBaseline: "central", children: node2.label })
    ] }, node2.id))
  ] }) });
}
function CanvasPanel({ load }) {
  const [state, setState] = (0, import_react.useState)({ status: "loading" });
  const [attempt, setAttempt] = (0, import_react.useState)(0);
  (0, import_react.useEffect)(() => {
    const controller = new AbortController();
    setState({ status: "loading" });
    load(controller.signal).then((snapshot) => {
      if (!controller.signal.aborted) setState({ status: "ready", snapshot });
    }).catch((error) => {
      if (!controller.signal.aborted) setState({ status: "error", message: error instanceof Error ? error.message : String(error) });
    });
    return () => controller.abort();
  }, [load, attempt]);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "mtm-canvas-page", "aria-label": "Canvas", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: state.status === "ready" ? state.snapshot.title : "Canvas" }),
      state.status === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
        state.snapshot.nodes.length,
        " nodes \xB7 ",
        state.snapshot.edges.length,
        " edges"
      ] })
    ] }),
    state.status === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { role: "status", children: "Loading canvas\u2026" }),
    state.status === "error" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { role: "alert", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: state.message }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => setAttempt((attempt2) => attempt2 + 1), children: "Retry" })
    ] }),
    state.status === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Graph, { snapshot: state.snapshot })
  ] });
}

// src/client/index.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
var inject = ["slots", "connection"];
function CanvasIcon({ size }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { width: size, height: size, viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "1.5", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M5 10 14 5M5 10l9 5" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "4", cy: "10", r: "2", fill: "currentColor" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "15", cy: "4.5", r: "2" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "15", cy: "15.5", r: "2" })
  ] });
}
function apply(ctx) {
  const connection = ctx.get("connection");
  const load = async (signal) => {
    const result = await connection.rpc.call("/api", "mtmCanvas/snapshot", { args: {} }, signal);
    if (!result.ok) throw new Error(result.error.message);
    const snapshot = snapshotSchema.safeParse(result.value);
    if (!snapshot.success) throw new Error("The host returned an invalid canvas snapshot.");
    return snapshot.data;
  };
  ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
    name: "sidebar.panellist",
    id: "mtm-canvas",
    label: "Canvas"
  }, CanvasIcon));
  ctx.slots.inject("main", () => ctx.slots.register({
    name: "main",
    key: "mtm-canvas",
    inject: () => ({ load })
  }, CanvasPanel));
}
return module.exports; }, meta: () => ({ stylesheets: { 'panel.css': { text: () => ".mtm-canvas-page {\n  box-sizing: border-box;\n  width: 100%;\n  height: 100%;\n  min-width: 0;\n  overflow: auto;\n  padding: calc(28px + var(--dsh-frame-top-clearance, 0px)) clamp(18px, 4vw, 48px) 32px;\n  background: var(--dsw-alias-bg-base, Canvas);\n  color: var(--dsw-alias-label-primary, CanvasText);\n  font-family: var(--dsh-font-family-text, inherit);\n}\n.mtm-canvas-page header {\n  display: flex;\n  align-items: baseline;\n  flex-wrap: wrap;\n  gap: 8px 20px;\n  justify-content: space-between;\n  margin-bottom: 20px;\n  padding-inline-start: var(--dsh-frame-leading-clearance, 0px);\n}\n.mtm-canvas-page h1 { margin: 0; font-size: 20px; line-height: 28px; font-weight: 550; overflow-wrap: anywhere; }\n.mtm-canvas-page header span { color: var(--dsw-alias-label-secondary, GrayText); font-size: 13px; }\n.mtm-canvas-graph {\n  display: grid;\n  place-items: center;\n  min-height: min(54vh, 440px);\n  border: 1px solid color-mix(in srgb, currentColor 17%, transparent);\n  border-radius: 12px;\n  background-image: radial-gradient(color-mix(in srgb, currentColor 13%, transparent) 1px, transparent 1px);\n  background-size: 16px 16px;\n  overflow: auto;\n}\n.mtm-canvas-graph svg { display: block; width: 100%; min-width: 360px; max-width: 820px; }\n.mtm-canvas-edge { fill: none; stroke: currentColor; stroke-width: 1.5; }\n.mtm-canvas-node { fill: var(--dsw-alias-bg-base, Canvas); stroke: color-mix(in srgb, currentColor 45%, transparent); }\n.mtm-canvas-graph text { fill: currentColor; font: 500 14px var(--dsh-font-family-text, system-ui); }\n" } } }) });
