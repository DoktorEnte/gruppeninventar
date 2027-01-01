# Abenteuerbuch

Gemeinsames Inventar für eine D&D-Runde. Die Daten liegen in Firestore, nicht in diesem Projekt.

- `quelle/index.html` und `quelle/adapter.js` bearbeiten, dann `python3 quelle/build.py` ausführen. Das erzeugt `index.html`, `adapter.js` und `version.json` im Hauptordner.
- Der Zugang läuft über einen Gruppencode im Link. Er steht nur in den Firestore-Regeln und in `privat/` und gehört nicht in dieses Projekt.

- `quelle/held.js` enthält Charakterbogen und Zauber, `quelle/kampagne.js` den Wechsel zwischen Kampagnen. `build.py` setzt beide in die Seite ein.
- Weitere Kampagnen liegen in denselben Sammlungen. Ihre Kennungen beginnen mit `~kampagne~`, die erste Kampagne hat keinen Vorsatz.
- `quelle/bild.js` schneidet eigene Bilder zu und verkleinert sie im Browser. Die Schriften in `schrift/` stehen unter der SIL Open Font License.
- `quelle/notiz.js` ist das Notizbuch, private Notizen sind verschlüsselt, der Schlüssel eines Charakters liegt in `meta/nk-<Charakter>`. `quelle/mini.js` ist die Miniaturansicht (abschaltbar mit `MINI`). `quelle/tour.js` ist die Führung beim ersten Öffnen. `quelle/neu.js` enthält Versionsnummer und Neuerungen.
- Charaktere, Gegenstände, Taschen und Protokoll liegen gebündelt in `meta/pk-…` und `meta/pl-…`, damit beim Öffnen wenige Dokumente gelesen werden. Die Sammlungen `chars`, `items`, `inv` und `log` sind der Stand von vor dem Umzug (Version 1.7.0), die App zieht beim ersten Öffnen selbst um.
- `quelle/platz.js` vergibt eigene Bereiche an andere Spielleitungen. Freigegebene Codes stehen in `verwaltung/<Ort>/plaetze/<Code>`, der Ort ergibt sich aus dem Schlüssel der ersten Spielleitung. Vorlage der Regeln: `quelle/firestore.rules.vorlage`.

## Zaubertexte

`zauber.json` enthält Zauber, Zustände, Klassentabellen, Volksmerkmale sowie Sprachen und Werkzeuge in umformatierter Form. Dieses Werk enthält Material aus dem Systemreferenzdokument 5.1 („SRD 5.1“) von Wizards of the Coast LLC, das unter https://dnd.wizards.com/de/resources/systems-reference-document verfügbar ist. Das SRD 5.1 ist lizenziert gemäß der Lizenz Creative Commons Namensnennung 4.0 International, die unter https://creativecommons.org/licenses/by/4.0/legalcode.de verfügbar ist. Als Textquelle diente https://github.com/blueteamer/dnd-srd-de.

`zauber-2024.json` enthält dasselbe für die Regeln von 2024 und entsteht mit `quelle/srd2024.py`. Dieses Werk enthält Material aus dem Systemreferenzdokument 5.2.1 („SRD 5.2.1“) von Wizards of the Coast LLC, verfügbar unter https://www.dndbeyond.com/srd. Das SRD 5.2.1 ist lizenziert gemäß Creative Commons Namensnennung 4.0 International Public License (verfügbar unter https://creativecommons.org/licenses/by/4.0/legalcode.de). Die Schriften in `schrift/` stehen unter der SIL Open Font License, die Texte liegen daneben.

`regeln-2014.json` und `regeln-2024.json` enthalten die Regelkapitel aus SRD 5.1 und SRD 5.2.1 in umformatierter Form und entstehen mit `quelle/srdregeln.py`. Dafür gelten dieselben Quellenangaben und Lizenzen (CC-BY-4.0).

Zusatzpakete aus eigenen Büchern gehören nicht in dieses Verzeichnis. Sie liegen nur in der Datenbank der jeweiligen Gruppe (`meta/pak-…`), Aufbau und Schalter stehen in `quelle/paket.js`.
