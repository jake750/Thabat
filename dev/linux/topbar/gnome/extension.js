// Thabat (ثبات): the next prayer in the GNOME top bar - created by jake750_
// It only reads ~/.local/share/thabat/bar.json, which Thabat writes through its helper while it is open (today's and
// tomorrow's prayer times, already worked out by Thabat with your settings). Nothing is sent anywhere, and it never plays a
// sound or shows a notification. Click it for today's times and «Open Thabat». GNOME 45 and later.
import GLib from 'gi://GLib';
import Gio from 'gi://Gio';
import St from 'gi://St';
import Clutter from 'gi://Clutter';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

const FILE = GLib.build_filenamev([GLib.get_user_data_dir(), 'thabat', 'bar.json']);
const ACT = GLib.build_filenamev([GLib.get_user_data_dir(), 'thabat', 'bar-act.json']);
const local = ms => GLib.DateTime.new_from_unix_local(Math.floor(ms / 1000));
const hm = ms => local(ms).format('%H:%M');
// 3.207.2: Thabat sends the time already written (24 or 12 hours) as the third item
const tm = x => typeof x[2] === 'string' && x[2] ? x[2].slice(0, 20) : hm(x[1]);
const day = ms => local(ms).format('%F');
function left(ms) {
    const m = Math.max(0, Math.round(ms / 60000)), h = Math.floor(m / 60);
    return h ? `${h}:${String(m % 60).padStart(2, '0')}` : `${m}′`;
}

export default class ThabatBar extends Extension {
    enable() {
        this._sig = '';
        this._btn = new PanelMenu.Button(0.5, 'Thabat', false);
        const box = new St.BoxLayout({style_class: 'panel-status-menu-box'});
        box.add_child(new St.Icon({gicon: Gio.icon_new_for_string(`${this.path}/thabat.png`), style_class: 'system-status-icon'}));
        this._label = new St.Label({text: '', y_align: Clutter.ActorAlign.CENTER, style_class: 'thabat-bar-label'});
        box.add_child(this._label);
        this._btn.add_child(box);
        this._btn.visible = false;
        Main.panel.addToStatusArea(this.uuid, this._btn, 0, 'right');
        this._tick();
        this._timer = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 20, () => {
            this._tick();
            return GLib.SOURCE_CONTINUE;
        });
    }

    disable() {
        if (this._timer)
            GLib.source_remove(this._timer);
        this._timer = 0;
        this._btn?.destroy();
        this._btn = null;
        this._label = null;
        this._sig = '';
    }

    _read() {
        try {
            const [ok, bytes] = GLib.file_get_contents(FILE);
            if (!ok)
                return null;
            const o = JSON.parse(new TextDecoder().decode(bytes));
            return o && Array.isArray(o.p) ? o : null;
        } catch (e) {
            return null;
        }
    }

    _tick() {
        if (!this._btn)
            return;
        const o = this._read(), now = Date.now();
        const p = o ? o.p.filter(x => Array.isArray(x) && typeof x[0] === 'string' && typeof x[1] === 'number').sort((a, b) => a[1] - b[1]) : [];
        const next = p.find(x => x[1] > now);
        if (!next) {
            this._btn.visible = false;
            return;
        }
        this._btn.visible = true;
        const ms = next[1] - now;
        this._label.text = ` ${next[0]} ${tm(next)}${ms < 3 * 3600e3 ? ` · ${left(ms)}` : ''}`;
        const sig = JSON.stringify([o.p, next[1], o.open, o.q]);
        if (sig === this._sig)
            return;
        this._sig = sig;
        const menu = this._btn.menu;
        menu.removeAll();
        const d = day(next[1]);
        for (const x of p.filter(y => day(y[1]) === d)) {
            const it = new PopupMenu.PopupMenuItem(`${tm(x)}    ${x[0]}`, {reactive: false});
            if (x[1] === next[1])
                it.label.style = 'font-weight: bold';
            else if (x[1] < now)
                it.opacity = 140;
            menu.addMenuItem(it);
        }
        menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
        // 3.196: today's wird and hifz portion, and «+1 page» (a line in bar-act.json that Thabat takes through its helper)
        const q = o.q && o.q.d === day(now) ? o.q : null;
        if (q) {
            for (const s of [q.w, q.h].filter(x => typeof x === 'string' && x))
                menu.addMenuItem(new PopupMenu.PopupMenuItem(s.slice(0, 80), {reactive: false}));
            if (typeof q.p === 'string' && q.p) {
                const plus = new PopupMenu.PopupMenuItem(q.p.slice(0, 60));
                plus.connect('activate', () => {
                    try {
                        let prev = '';
                        try {
                            const [ok, b] = GLib.file_get_contents(ACT);
                            if (ok)
                                prev = new TextDecoder().decode(b).slice(-4000);
                        } catch (e) {}
                        GLib.file_set_contents(ACT, `${prev}{"wird":1,"ts":${Date.now()}}
`);
                    } catch (e) {
                        console.error(e);
                    }
                });
                menu.addMenuItem(plus);
            }
            menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
        }
        const open = new PopupMenu.PopupMenuItem(o.open || 'Thabat');
        open.connect('activate', () => {
            try {
                Gio.DesktopAppInfo.new('thabat.desktop')?.launch([], null);
            } catch (e) {
                console.error(e);
            }
        });
        menu.addMenuItem(open);
    }
}
