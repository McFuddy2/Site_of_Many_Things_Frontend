// When to show the Ko-fi support card.
//
// Features call requestKofiAsk(placement) right after someone got something out
// of the site (a shared tracker session ended, a spellbook was saved). The card
// itself is rendered once, in AppRouter, because saving a spellbook navigates to
// /library straight away and anything rendered by the Spell Searcher would
// unmount before it could be read.
//
// At most one ask per browser visit, across every placement.

export const KOFI_URL = "https://ko-fi.com/adorablyaberrant";

const SHOWN_KEY = "somt_kofi_prompt_shown";

export const KOFI_ASK_COPY = {
	tracker_session_end: {
		heading: "Good game.",
		body: "If the tracker kept your table moving, you can help keep it free.",
	},
	spellbook_save: {
		heading: "Spellbook saved.",
		body: "The Site of Many Things is free and built by a small team in our spare time. If it saved you some time, a Ko-fi tip helps keep the lights on.",
	},
};

const listeners = new Set();

export function onKofiAsk(listener) {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

// Claims this visit's one ask. If sessionStorage is blocked we can't promise
// "once per visit", so stay quiet instead of risking a nag.
export function claimKofiAsk(placement) {
	try {
		if (sessionStorage.getItem(SHOWN_KEY)) {
			return false;
		}
		sessionStorage.setItem(SHOWN_KEY, "1");
	} catch {
		return false;
	}
	trackKofiAsk("shown", placement);
	return true;
}

export function requestKofiAsk(placement) {
	if (!KOFI_ASK_COPY[placement] || !claimKofiAsk(placement)) {
		return;
	}
	listeners.forEach((listener) => listener(placement));
}

// action: "shown" | "click" | "dismiss"
export function trackKofiAsk(action, placement) {
	if (typeof window.gtag === "function") {
		window.gtag("event", `kofi_prompt_${action}`, { placement });
	}
}
