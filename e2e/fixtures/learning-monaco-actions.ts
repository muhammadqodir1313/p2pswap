import { editor } from "monaco-editor/editor/editor.api.js";

export async function formatHtml() {
  const view = editor.getEditors().find((editor) => editor.getModel()?.getLanguageId() === "html");
  const action = view?.getAction("editor.action.formatDocument");
  if (!action?.isSupported()) return false;
  await action.run();
  return true;
}

export function hasCssDiagnostic() {
  const model = editor.getModels().find((model) => model.getLanguageId() === "css");
  if (!model) return false;
  return editor
    .getModelMarkers({ resource: model.uri, owner: "css" })
    .some((marker) => marker.message.includes("colore"));
}

export function cssUndoBoundary() {
  const model = editor.getModels().find((model) => model.getLanguageId() === "css");
  if (!model) throw new Error("CSS model is unavailable");
  model.pushStackElement();
  return model.canUndo();
}
