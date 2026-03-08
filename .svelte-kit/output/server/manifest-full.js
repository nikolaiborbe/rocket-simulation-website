export const manifest = (() => {
function __memo(fn) {
	let value;
	return () => value ??= (value = fn());
}

return {
	appDir: "_app",
	appPath: "_app",
	assets: new Set(["favicon.ico","favicon.png"]),
	mimeTypes: {".png":"image/png"},
	_: {
		client: {start:"_app/immutable/entry/start.DCii_jdi.js",app:"_app/immutable/entry/app.rLY8MANQ.js",imports:["_app/immutable/entry/start.DCii_jdi.js","_app/immutable/chunks/D5kWRgbO.js","_app/immutable/chunks/BgW9dLve.js","_app/immutable/chunks/CQ1dOuDj.js","_app/immutable/entry/app.rLY8MANQ.js","_app/immutable/chunks/DEWzADgs.js","_app/immutable/chunks/BgW9dLve.js","_app/immutable/chunks/CW-sbM8I.js","_app/immutable/chunks/CQ1dOuDj.js","_app/immutable/chunks/BPHSeDKV.js","_app/immutable/chunks/vu7CC3Dm.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
		nodes: [
			__memo(() => import('./nodes/0.js')),
			__memo(() => import('./nodes/1.js')),
			__memo(() => import('./nodes/2.js'))
		],
		remotes: {
			
		},
		routes: [
			{
				id: "/",
				pattern: /^\/$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 2 },
				endpoint: null
			}
		],
		prerendered_routes: new Set([]),
		matchers: async () => {
			
			return {  };
		},
		server_assets: {}
	}
}
})();
