// Makes every block that scrolls sideways reachable by keyboard, and gives each one a name of its
// own. Expressive Code already makes a wide code block focusable (role "region", tabindex 0) but
// leaves it unnamed, so two of them on one page are two regions with the same empty name. Wide
// tables and Mermaid diagrams were not focusable at all, so a keyboard could not scroll them. A
// table scrolls inside the div that src/table-scroll.ts puts around it, and that div is the
// region.
(() => {
	const KINDS = [
		{ selector: ".expressive-code pre", label: "Code block", managed: false },
		// The wrapper, not the table: a table given role="region" stops being a table.
		{ selector: ".sl-markdown-content .table-scroll", label: "Table", managed: true },
		{ selector: "pre.mermaid", label: "Diagram", managed: true },
	];

	function set(element, name, value) {
		if (value === null) {
			if (element.hasAttribute(name)) element.removeAttribute(name);
		} else if (element.getAttribute(name) !== value) {
			element.setAttribute(name, value);
		}
	}

	function update() {
		for (const kind of KINDS) {
			let n = 0;
			for (const element of document.querySelectorAll(kind.selector)) {
				// Expressive Code decides for its own blocks; tables and diagrams are decided here.
				if (kind.managed) {
					const wide = element.scrollWidth > element.clientWidth;
					set(element, "tabindex", wide ? "0" : null);
					set(element, "role", wide ? "region" : null);
				}
				if (element.getAttribute("role") !== "region") {
					set(element, "aria-label", null);
					continue;
				}
				n += 1;
				const caption = element.closest("figure")?.querySelector("figcaption .title")?.textContent;
				const title = caption?.trim() || (element.closest(".is-terminal") ? "Terminal window" : "");
				set(element, "aria-label", `${kind.label} ${n}${title ? `: ${title}` : ""}`);
			}
		}
	}

	let timer;
	function soon() {
		clearTimeout(timer);
		timer = setTimeout(update, 100);
	}

	const resized = new ResizeObserver(soon);
	function watch() {
		for (const kind of KINDS) {
			for (const element of document.querySelectorAll(kind.selector)) resized.observe(element);
		}
		soon();
	}

	// Expressive Code sets and removes the role after its own resize checks, and Mermaid draws its
	// diagrams after the page has loaded.
	new MutationObserver((records) => {
		if (records.some((record) => record.type === "childList" || record.attributeName === "role")) {
			watch();
		}
	}).observe(document.body, { attributes: true, attributeFilter: ["role"], childList: true, subtree: true });

	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch);
	else watch();
	window.addEventListener("load", watch);
})();
