

export const index = 0;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/_layout.svelte.js')).default;
export const imports = ["_app/immutable/nodes/0.BJ6ndDR9.js","_app/immutable/chunks/vu7CC3Dm.js","_app/immutable/chunks/BgW9dLve.js","_app/immutable/chunks/CW-sbM8I.js"];
export const stylesheets = ["_app/immutable/assets/0.8wcoxU-b.css"];
export const fonts = [];
