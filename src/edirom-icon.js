/**
 *  Edirom Online Core Web Components
 *  Copyright (C) 2026 The Edirom Project
 *  http://www.edirom.de
 *
 *  Edirom Online is free software: you can redistribute it and/or modify
 *  it under the terms of the GNU General Public License as published by
 *  the Free Software Foundation, either version 3 of the License, or
 *  (at your option) any later version.
 *
 *  Edirom Online is distributed in the hope that it will be useful,
 *  but WITHOUT ANY WARRANTY; without even the implied warranty of
 *  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 *  GNU General Public License for more details.
 *
 *  You should have received a copy of the GNU General Public License
 *  along with Edirom Online. If not, see <http://www.gnu.org/licenses/>.
 * 
 * -----------------------------------------------------------------------
 * 
 *  About
 *  edirom-icon.js
 *
 *  Web Component: <edirom-icon>
 *  - Lightweight wrapper for Material Design icons (via Google Material Icons font)
 *  - Usage:
 *     <edirom-icon name="home"></edirom-icon>
 *     <edirom-icon name="home" size="36" color="#f33" spin rotate="45"></edirom-icon>
 *     <edirom-icon role="button" tabindex="0" name="menu"></edirom-icon>
 *  - Mapping:
 *    There is a basic mapping of some edirom icon names to Material icon names.
 *    Extend the mapping in the _mapIconName method as needed.
 *  - You can also place custom SVG/HTML inside the element (slot) to override the font icon.
 */

// --- Path Resolution ---
// Resolve the directory where this JS file lives, relative to the module source
const cssPath = new URL('../assets/css/material-symbols-outlined.css', import.meta.url).href;

class EdiromIcon extends HTMLElement {
    static get observedAttributes() {
        return ['name', 'size', 'color', 'spin', 'rotate', 'aria-label', 'role', 'button', 'pressed'];
    }

    constructor() {
        super();
        this._shadow = this.attachShadow({ mode: 'open' });
        this._root = document.createElement('span');
        this._rootPart = null;
        // Ensure fonts are loaded once per document
        if (!window.__edirom_icon_fonts_loaded) {
            window.__edirom_icon_fonts_loaded = false;
        }
    }

    connectedCallback() {
        if (!window.__edirom_icon_fonts_loaded) {
            EdiromIcon._loadMaterialIconFonts();
            window.__edirom_icon_fonts_loaded = true;
        }
        this._render();
        // keyboard support for role="button"
        this._onKeyDown = (e) => {
            if ((this.getAttribute('role') || this.hasAttribute('button')) && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                this.click();
            }
        };
        this.addEventListener('keydown', this._onKeyDown);
    }

    disconnectedCallback() {
        this.removeEventListener('keydown', this._onKeyDown);
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (oldValue !== newValue) this._render();
    }

    // property <-> attribute helpers
    get name() { return this.getAttribute('name') || ''; }
    set name(v) { this.setAttribute('name', v); }

    get size() { return this.getAttribute('size') || ''; }
    set size(v) { this.setAttribute('size', v); }

    get color() { return this.getAttribute('color') || ''; }
    set color(v) { this.setAttribute('color', v); }

    get spin() { return this.hasAttribute('spin'); }
    set spin(v) { if (v) this.setAttribute('spin', ''); else this.removeAttribute('spin'); }

    get rotate() { return this.getAttribute('rotate') || ''; }
    set rotate(v) { if (v === null) this.removeAttribute('rotate'); else this.setAttribute('rotate', String(v)); }

    get pressed() { return this.hasAttribute('pressed'); }
    set pressed(v) { if (v) this.setAttribute('pressed', ''); else this.removeAttribute('pressed'); }

    // core render method
    _render() {
        const name = this.getAttribute('name');
        const sizeAttr = this.getAttribute('size');
        const color = this.getAttribute('color') || '';
        const spin = this.hasAttribute('spin');
        const rotate = this.getAttribute('rotate');

        const isFill = sizeAttr === 'fill';

        // Build the internal DOM only once
        this._shadow.innerHTML = ''; // clear
        const style = document.createElement('style');
        style.textContent = `
            :host {
                display: ${isFill ? 'block' : 'inline-block'};
                ${isFill ? 'width: 100%; height: 100%; container-type: size;' : 'vertical-align: middle;'}
                line-height: 0;
                /* button hover / pressed backgrounds are derived from this */
                --_ei-secondary: var(--secondary-color, #cacaca);
            }
            .icon {
                display: ${isFill ? 'flex' : 'inline-block'};
                ${isFill ? 'width: 100%; height: 100%; align-items: center; justify-content: center;' : ''}
                font-family: 'Material Symbols Outlined';
                font-weight: normal;
                font-style: normal;
                font-size: ${isFill ? 'min(100cqi, 100cqb)' : 'var(--edirom-icon-size, 24px)'};
                line-height: 1;
                letter-spacing: normal;
                text-transform: none;
                white-space: nowrap;
                word-wrap: normal;
                direction: ltr;
                -webkit-font-feature-settings: 'liga';
                -webkit-font-smoothing: antialiased;
                -moz-osx-font-smoothing: grayscale;
                user-select: none;
                -webkit-user-select: none;
                transition: transform 0.2s linear;
                color: var(--edirom-icon-color, inherit);
            }

            .button {
                cursor: pointer;
            }

            .button.pressed {
                background-color: color-mix(in oklch, var(--_ei-secondary) 88%, black) !important;
                box-shadow: 0 1px 1px rgba(8, 8, 8, 0.5) inset;
            }

            .button:hover {
                background-color: color-mix(in oklch, var(--_ei-secondary) 97%, black) !important;
                box-shadow: 0 1px 1px rgba(8, 8, 8, 0.45) inset;
            }

            /* spin animation */
            @keyframes edirom-icon-spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
            }
            .spin {
                animation: edirom-icon-spin 1s linear infinite;
            }

            /* allow slotted SVG or inline content to size correctly */
            ::slotted(svg) { width: 1em; height: 1em; display: inline-block; vertical-align: middle; fill: currentColor; }
        `;

        const wrapper = document.createElement('span');
        wrapper.className = 'material-symbols-outlined icon';
        wrapper.setAttribute('part', 'icon');

        // apply color
        if (color) wrapper.style.setProperty('--edirom-icon-color', color);

        // apply size (support number and units, but not 'fill' which is handled via CSS)
        if (sizeAttr && !isFill) {
            const sizeValue = EdiromIcon._normalizeSize(sizeAttr);
            wrapper.style.setProperty('--edirom-icon-size', sizeValue);
        }

        // spin
        if (spin) wrapper.classList.add('spin');

        // rotate
        if (rotate) {
            // rotate is degrees (number or "45deg")
            const deg = rotate.toString().trim();
            wrapper.style.transform = (spin ? '' : `rotate(${deg}${/deg$/.test(deg) ? '' : 'deg'})`);
        }

        // pressed state
        if (this.hasAttribute('pressed')) {
            wrapper.classList.add('pressed');
        }

        // ARIA
        const ariaLabel = this.getAttribute('aria-label');
        if (ariaLabel) wrapper.setAttribute('aria-label', ariaLabel);

        // If the element has children (slotted content), use a slot to display them.
        if (this.hasChildNodes()) {
            const slot = document.createElement('slot');
            wrapper.appendChild(slot);
        } else if (name) {
            // Use the ligature text approach for Material Icons
            wrapper.textContent = EdiromIcon._mapIconName(name);
        } else {
            // empty state: render nothing
        }

        // role/button behavior
        if (this.hasAttribute('button') || this.getAttribute('role') === 'button') {
            wrapper.classList.add('button');
            if (!this.hasAttribute('tabindex')) this.setAttribute('tabindex', '0');
        }

        this._shadow.appendChild(style);
        this._shadow.appendChild(wrapper);
    }

    // helper: normalize size attribute into a valid CSS size string
    static _normalizeSize(size) {
        if (!size) return '24px';
        const s = String(size).trim();
        if (/^[\d.]+$/.test(s)) return `${s}px`;
        if (/^\d+(\.\d+)?(px|em|rem|%)$/.test(s)) return s;
        // e.g. '2x' -> 2em
        if (/^\d+x$/.test(s)) return `${parseInt(s, 10)}em`;
        return s; // fallback
    }

    // inject Material Icon font
    static _loadMaterialIconFonts() {
        if (document.querySelector('link[data-edirom-material-icons]')) return;

        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = cssPath; // Uses the module-relative URL computed at the top
        link.setAttribute('data-edirom-material-icons', '1');
        document.head.appendChild(link);
    }

    // mapping of icon names to Material names
    static _mapIconName(name) {

        const map = {
            'eo_page_view': "content_copy",
            'eo_measure_view': 'align_items_stretch',
            'eo_reset_view': 'recenter',
            'eo_previous': 'arrow_left',
            'eo_next': 'arrow_right',
            'eo_voice_filter': 'checklist',
            'eo_sort_grid': 'dataset',
            'eo_sort_vertical': 'splitscreen_portrait',
            'eo_sort_horizontal': 'splitscreen_landscape',
            'eo_toggle_measures': 'pin',
            'eo_toggle_measures_off': 'capture',
            'eo_toggle_annotations': 'comment',
            'eo_toggle_annotations_off': 'comments_disabled',
            'eo_concordance_navigator': 'sync_alt',
            'eo_list_view': 'data_table',
            'eo_open_all': 'select_window',
            'eo_close_all': 'select_window_off',
            'eo_about': 'info',
            'eo_help': 'help',
            'eo_search': 'search',
            'eo_language_switch': 'language'

            // ... add more mappings as needed
        }

        if (name in map) {
            return map[name];
        } else {
            return name;
        }
    }
}

// Define the custom element if not already defined
if (!customElements.get('edirom-icon')) {
    customElements.define('edirom-icon', EdiromIcon);
}

export { EdiromIcon };