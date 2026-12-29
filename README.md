# Gruppeninventar

Gemeinsames Inventar für eine D&D-Runde. Die Daten liegen in Firestore, nicht in diesem Projekt.

- `quelle/index.html` und `quelle/adapter.js` bearbeiten, dann `python3 quelle/build.py` ausführen. Das erzeugt `index.html`, `adapter.js` und `version.json` im Hauptordner.
- Der Zugang läuft über einen Gruppencode im Link. Er steht nur in den Firestore-Regeln und in `privat/` und gehört nicht in dieses Projekt.
