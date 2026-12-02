// Thabat (ثبات): the next prayer in the KDE Plasma panel - created by jake750_
// It only reads ~/.local/share/thabat/bar.json, which Thabat writes through its helper while it is open (today's and tomorrow's
// prayer times). Nothing is sent anywhere; no sound, no notification. Hover: today's times. Click: open Thabat. Plasma 6.
import QtQuick
import QtQuick.Layouts
import org.kde.plasma.plasmoid
import org.kde.plasma.components as PC3
import org.kde.plasma.plasma5support as P5Support

PlasmoidItem {
    id: root
    property var times: []
    property string nextName: ""
    property double nextAt: 0
    property string nextTm: ""
    property double now: Date.now()
    property var quran: null

    preferredRepresentation: compactRepresentation
    toolTipMainText: nextAt > 0 ? nextName + "  " + nextTm : "Thabat · ثبات"
    toolTipSubText: times.map(x => tm(x) + "    " + x[0]).join("\n")

    function hm(ms) { return Qt.formatTime(new Date(ms), "hh:mm") }
    function tm(x) { return typeof x[2] === "string" && x[2] ? x[2].slice(0, 20) : hm(x[1]) }   // 3.207.2: written by Thabat (24 or 12 hours)
    function left(ms) {
        const m = Math.max(0, Math.round(ms / 60000)), h = Math.floor(m / 60)
        return h ? h + ":" + String(m % 60).padStart(2, "0") : m + "′"
    }
    function parse(txt) {
        let o = null
        try { o = JSON.parse(txt) } catch (e) { o = null }
        now = Date.now()
        const q = o && o.q && typeof o.q === "object" ? o.q : null
        quran = q && q.d === Qt.formatDate(new Date(), "yyyy-MM-dd") ? q : null
        const p = o && Array.isArray(o.p) ? o.p.filter(x => Array.isArray(x) && typeof x[1] === "number").sort((a, b) => a[1] - b[1]) : []
        const n = p.find(x => x[1] > now)
        if (!n) { nextName = ""; nextAt = 0; nextTm = ""; times = []; return }
        nextName = n[0]
        nextAt = n[1]
        nextTm = tm(n)
        const d = new Date(n[1]).toDateString()
        times = p.filter(x => new Date(x[1]).toDateString() === d)
    }
    function refresh() { sh.connectSource("cat \"${XDG_DATA_HOME:-$HOME/.local/share}/thabat/bar.json\" 2>/dev/null # " + Date.now()) }

    P5Support.DataSource {
        id: sh
        engine: "executable"
        connectedSources: []
        onNewData: (source, data) => {
            disconnectSource(source)
            if (source.indexOf("bar.json") >= 0)
                root.parse(data["stdout"] || "")
        }
    }
    Timer { interval: 20000; running: true; repeat: true; triggeredOnStart: true; onTriggered: root.refresh() }

    compactRepresentation: MouseArea {
        Layout.minimumWidth: lbl.implicitWidth + 10
        Layout.preferredWidth: lbl.implicitWidth + 10
        onClicked: sh.connectSource("gtk-launch thabat 2>/dev/null || kioclient exec \"${XDG_DATA_HOME:-$HOME/.local/share}/applications/thabat.desktop\"")
        PC3.Label {
            id: lbl
            anchors.centerIn: parent
            text: root.nextAt > 0
                  ? root.nextName + " " + root.nextTm + (root.nextAt - root.now < 3 * 3600000 ? " · " + root.left(root.nextAt - root.now) : "")
                  : "ثبات"
        }
    }
    fullRepresentation: ColumnLayout {
        Repeater {
            model: root.times
            PC3.Label { text: root.tm(modelData) + "    " + modelData[0]; font.bold: modelData[1] === root.nextAt }
        }
        // 3.196: today's wird and hifz portion; «+1 page» adds a line to bar-act.json, which Thabat takes through its helper
        PC3.Label { visible: !!(root.quran && root.quran.w); text: root.quran && root.quran.w ? String(root.quran.w).slice(0, 80) : "" }
        PC3.Label { visible: !!(root.quran && root.quran.h); text: root.quran && root.quran.h ? String(root.quran.h).slice(0, 80) : "" }
        PC3.Button {
            visible: !!(root.quran && root.quran.p)
            text: root.quran && root.quran.p ? String(root.quran.p).slice(0, 60) : ""
            onClicked: sh.connectSource("printf '{\"wird\":1}\\n' >> \"${XDG_DATA_HOME:-$HOME/.local/share}/thabat/bar-act.json\" # " + Date.now())
        }
    }
}
