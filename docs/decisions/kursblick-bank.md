# Kursblick: Depot wie bei der Bank, echter Gewinn und weitere Analysen

Auftrag Noah 27.12.2026: «1:1 in kursblick abbilden mit noch vielen weiteren analysen» (Thread «Kursblick um interessante Märkte erweitern»). Antwort auf die fünf Fragen: **«1c 2a 3 a b und c 4a 5 a b c d»**.

- **1c:** Käufe kommen aus einer Datei und ab jetzt auch durch Einfügen der Bank-Zeilen. «Liste einlesen» versteht die Zeilen einer Bank-App («Stück × Name Preis CHF Kauf Tag Monat Jahr») und eine fünfte Spalte «Tag» in der eigenen Liste. Jeder Name der Bank bekommt einmal sein Symbol (Einstellung `kurse.bankname`, nur Name und Symbol, kein Betrag).
- **2a:** Tabelle wie bei der Bank: Anzahl, Totalwert, Veränderung, Gewinn/Verlust in Franken und Prozent, Preis, Einstandskurs; ein Tipp auf die Überschrift erklärt die Spalte.
- **3 a b c:** Gewinn wie bei der Bank (ohne Gebühren) und «Echter Gewinn»: nach den Gebühren der Käufe und dem, was ein Verkauf heute kosten würde (Stempelsteuer, Einstellung `kurse.stempel`, plus die Gebührentabelle aus «Kosten bei deiner Bank»). Gebühren, die nicht eingetragen sind, sind geschätzt und so beschriftet. Dividenden zählen im Gewinn schon mit, sobald sie im Journal stehen (`bewerteRechnung`).
- **4a:** Ziel je Gruppe stellt die Person selbst ein («Dein Gesamtbild»); neu «Was wäre, wenn ich kaufe …» mit dem Betrag bis zum Ziel. Nur eine Rechnung, kein Rat, nichts wird gespeichert.
- **5 a b c d:** «Dein Depot genauer»: grösster Posten und Währungen, Schwankung und tiefster Rückgang der letzten 12 Monate mit den Stücken von heute, laufende Fondskosten (TER, Einstellung `kurse.ter`) pro Jahr und über 20 Jahre bei gleichem Wert. Verlauf mit Kauftagen (a) und eine Zeile auf Heute (d) folgen im zweiten Teil.
- **Privat:** Beträge, Stückzahlen und die Titel des echten Depots bleiben auf dem Gerät und in Claudes privatem Ordner; im Repo, in Bildern und in den Tests stehen nur erfundene Zahlen und Namen.
- **Kein Rat:** keine Steuerhinweise, kein «kaufe jetzt». Die Stempelsätze stellt die Person je Titel selbst ein (Schweizer Fonds meist 0.075 %, ausländische 0.15 %).
