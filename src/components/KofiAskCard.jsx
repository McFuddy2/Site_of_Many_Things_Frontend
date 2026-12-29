// Ko-fi support ask. Wording and the once-per-visit rule live in
// src/utils/kofiAsk.js.
//
// KofiAskCard is the small, non-blocking corner card, mounted once in AppRouter
// and opened by requestKofiAsk(). KofiAskContent is the same ask without the
// card, for the tracker's "host ended the session" modal, so a joiner never
// gets a second popup on top of that one.

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { KOFI_ASK_COPY, KOFI_URL, onKofiAsk, trackKofiAsk } from "../utils/kofiAsk";
import "./KofiAskCard.css";

export function KofiAskContent({ placement, onClose }) {
	const { heading, body } = KOFI_ASK_COPY[placement];

	useEffect(() => {
		const handleKeyDown = (event) => {
			if (event.key === "Escape") {
				trackKofiAsk("dismiss", placement);
				onClose();
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [placement, onClose]);

	const close = (action) => {
		trackKofiAsk(action, placement);
		onClose();
	};

	return (
		<>
			<button type="button" className="kofi-ask-close" onClick={() => close("dismiss")} aria-label="Dismiss">
				<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
					<path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
				</svg>
			</button>
			<p className="kofi-ask-heading">{heading}</p>
			<p className="kofi-ask-body">{body}</p>
			<div className="kofi-ask-actions">
				<a
					className="kofi-ask-support"
					href={KOFI_URL}
					target="_blank"
					rel="noopener noreferrer"
					onClick={() => close("click")}
				>
					Support on Ko-fi
				</a>
				<button type="button" className="kofi-ask-not-now" onClick={() => close("dismiss")}>
					Not now
				</button>
			</div>
		</>
	);
}

export default function KofiAskCard() {
	const [placement, setPlacement] = useState(null);
	const [close] = useState(() => () => setPlacement(null));
	const reduceMotion = useReducedMotion();
	const offset = reduceMotion ? 0 : 16;

	useEffect(() => onKofiAsk(setPlacement), []);

	return (
		// The live region stays mounted so screen readers announce the card
		// without focus being pulled away from what the user was doing.
		<div className="kofi-ask-region" role="status">
			<AnimatePresence>
				{placement ? (
					<motion.div
						className="kofi-ask-card"
						initial={{ opacity: 0, y: offset }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: offset }}
						transition={{ duration: reduceMotion ? 0 : 0.25 }}
					>
						<KofiAskContent placement={placement} onClose={close} />
					</motion.div>
				) : null}
			</AnimatePresence>
		</div>
	);
}
