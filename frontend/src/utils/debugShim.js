// This is a simple shim for the debug module that works in the browser
if (typeof window !== "undefined") {
  window.process = window.process || {};
  window.process.env = window.process.env || {};
  window.process.browser = true;
}
