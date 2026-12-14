import { html, css, LitElement } from '../../assets/lit-core-2.7.4.min.js';

// Screenshots saved with one history turn. Images load on demand; a click toggles full width.
export class SessionShots extends LitElement {
    static properties = {
        sessionId: { type: String },
        names: { type: Array },
        _urls: { state: true },
        _expanded: { state: true },
    };

    static styles = css`
        :host {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            margin: 6px 0;
        }
        img {
            max-height: 120px;
            max-width: 100%;
            border: 1px solid var(--border-color, #444);
            border-radius: 4px;
            cursor: zoom-in;
        }
        img.expanded {
            max-height: none;
            cursor: zoom-out;
        }
    `;

    constructor() {
        super();
        this.names = [];
        this._urls = [];
        this._expanded = -1;
    }

    updated(changed) {
        if (changed.has('sessionId') || changed.has('names')) void this._load();
    }

    async _load() {
        const { sessionId, names } = this;
        if (!sessionId || !names?.length) {
            if (this._urls.length) this._urls = [];
            return;
        }
        const urls = await Promise.all(names.map(name => window.deskNoteStorage.getSessionImage(sessionId, name)));
        if (sessionId === this.sessionId && names === this.names) this._urls = urls.filter(Boolean);
    }

    render() {
        return this._urls.map(
            (url, index) =>
                html`<img
                    class=${this._expanded === index ? 'expanded' : ''}
                    src=${url}
                    alt="截图 ${index + 1}"
                    @click=${() => {
                        this._expanded = this._expanded === index ? -1 : index;
                    }}
                />`
        );
    }
}

customElements.define('session-shots', SessionShots);
