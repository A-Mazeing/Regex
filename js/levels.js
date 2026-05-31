// Geändert: Modul 7 als eigenständiger Falleinsatz mit langem Beweismittel-Text (Scrollbox) und vier Regex-Zielen (E-Mail, Telefon, Datum, URL) umgesetzt.
// Regex-Lösungen und Test-Cases für die Trainingsmodule bleiben didaktisch konsistent.
export const TRAINING_LEVEL_COUNT = 6;
export const TOTAL_LEVELS = 7;
export const TASKS_PER_LEVEL = 2;

const caseEvidence = `Auszug aus den Beweismitteln (zusammengeführt aus Mails, Chats, Notizen, Browser-Verlauf):

[08:11] Mail-Entwurf von l.mayer@campus.org an team@einsatz.de: "Treffpunkt auf https://archive.example.org/case/17"
[08:15] Notiz: "Backup-URL: http://intranet.polizei.local/files"
[08:20] Chat: "Rückruf unter +49 30 1234567 oder 030 9876543"
[08:24] Kalender: "Observation geplant am 14.03.2026, Ersatztermin 15.03.2026"
[08:32] Browser: "https://docs.example.com/report?id=77" geöffnet
[08:35] Mail-Header: suspect.one@mail.de, helper_2@service.net, invalid@@mail.de
[08:41] Messenger: "Neue Nummer 0176 12345678, alte Nummer 017612345678"
[08:49] Notiz: "Dokumentiert am 01.04.2026; Referenzdatum 31.12.2025"
[08:53] URL-Splitter: "www.keine-vollstaendige-url.de" (ohne Protokoll), "https://valid.example.de/path"
[09:02] Kontaktliste: a.b@schule.de | x@x.de | kontakt@dienststelle.gov
[09:07] Falsche Datumsangaben: 2026-03-14, 14/03/2026, 32.01.2026
[09:11] Interne Nachricht: "Rufen Sie 040 123456 an, falls 040 12 nicht erreichbar ist"
[09:18] Linkhinweis: "http://evidence.example.de/logs" und "https://ops.example.io"`;

export const levels = [
  {
    id: 1,
    title: "Trainings-Akte 01 - Erste Spuren lesen",
    topic: "Platzhalter und literale Zeichen",
    explanation:
      "Im Ermittlungsalltag sind Einträge oft beschädigt. Manchmal fehlt in einem Namen oder Code genau ein Zeichen. Mit dem Punkt . nutzen Sie einen Platzhalter für genau ein beliebiges Zeichen.",
    symbolGuide: [
      {
        symbol: "^ und $",
        meaning: "^ markiert den Anfang und $ das Ende des gesamten Eintrags.",
        example: "^cat$ trifft nur cat - nicht cats oder my cat"
      },
      {
        symbol: ".",
        meaning: "Steht für genau ein beliebiges einzelnes Zeichen.",
        example: "a.c trifft abc, a7c, a$c - nicht ac oder abcc"
      },
      {
        symbol: "\\",
        meaning: "Escaped Sonderzeichen, damit sie als normales Zeichen gelesen werden.",
        example: "a\\.c trifft a.c (Punkt als echtes Zeichen)"
      },
      {
        symbol: "Literal (z. B. a, c)",
        meaning: "Normale Zeichen müssen exakt im Text vorkommen.",
        example: "cat trifft cat - nicht cut"
      }
    ],
    tasks: [
      {
        briefing:
          "Im Notizbuch des Opfers wurden mögliche Übergabecodes gefunden. Sie sollen nur die passenden Codes markieren.",
        prompt:
          "Finden Sie in diesem Text nur Codes mit genau drei Zeichen, die mit a beginnen und mit c enden.",
        evidenceText:
          "Beweisliste: abc | a1c | a-c | ac | abcc | xa c | azc | a9c | a c",
        tests: {
          shouldMatch: ["abc", "a1c", "a-c"],
          shouldNotMatch: ["ac", "abcc", "xa c"]
        },
        hint: "Setzen Sie zwischen a und c genau einen Platzhalter.",
        solution: "a.c"
      },
      {
        briefing:
          "Ein Chatfilter soll nur das exakt gesuchte Kennwort ausgeben.",
        prompt:
          "Extrahieren Sie ausschließlich das vollständige Wort cat (ohne Zusatz davor oder danach).",
        evidenceText:
          "Chat-Auszug: cat | cats | my cat | Cat | cat",
        requireAnchors: true,
        tests: {
          shouldMatch: ["cat"],
          shouldNotMatch: ["cats", "my cat", "Cat"]
        },
        hint: "Sichern Sie Anfang und Ende des gesamten Eintrags ab.",
        solution: "^cat$"
      }
    ]
  },
  {
    id: 2,
    title: "Trainings-Akte 02 - Verdächtige eingrenzen",
    topic: "Zeichenklassen [ ]",
    explanation:
      "Bei großen Datenmengen zählt Präzision. Mit Zeichenklassen definieren Sie gezielt, welche Zeichen überhaupt in Frage kommen - statt jeden Eintrag einzeln zu prüfen.",
    symbolGuide: [
      {
        symbol: "[ ]",
        meaning: "Erlaubt ein Zeichen aus einer festgelegten Gruppe.",
        example: "[abc] trifft a, b, c"
      },
      {
        symbol: "[0-9]",
        meaning: "Bereichsschreibweise für alle Ziffern von 0 bis 9.",
        example: "^[0-9][0-9]$ trifft 42 - nicht 7 oder 4a"
      }
    ],
    tasks: [
      {
        briefing:
          "Im Zugriffprotokoll werden kurze PIN-Codes gesucht.",
        prompt:
          "Finden Sie ausschließlich zweistellige Zahlen (nur Ziffern).",
        evidenceText:
          "Protokoll: 42 | 09 | 7 | 123 | 4a | 88",
        requireAnchors: true,
        tests: {
          shouldMatch: ["42", "09"],
          shouldNotMatch: ["7", "123", "4a"]
        },
        hint: "Nutzen Sie die Ziffernklasse zweimal und prüfen Sie den gesamten String.",
        solution: "^[0-9][0-9]$"
      },
      {
        briefing:
          "Ein Beweiszettel enthält nur ein einzelnes Initial aus einem engen Buchstabenbereich.",
        prompt:
          "Finden Sie genau einen Kleinbuchstaben von a bis f.",
        evidenceText:
          "Initiale: a | f | c | g | A | ab | d",
        tests: {
          shouldMatch: ["a", "f", "c"],
          shouldNotMatch: ["g", "A", "ab"]
        },
        hint: "Arbeiten Sie mit einem Bereich innerhalb eckiger Klammern.",
        solution: "^[a-f]$"
      }
    ]
  },
  {
    id: 3,
    title: "Trainings-Akte 03 - Aliasse erkennen",
    topic: "Optionale Zeichen ?",
    explanation:
      "In Fallakten tauchen Namen oft in leicht abgewandelter Schreibweise auf. Mit ? modellieren Sie Zeichen, die optional vorkommen dürfen.",
    symbolGuide: [
      {
        symbol: "?",
        meaning: "Das Zeichen davor darf 0-mal oder 1-mal vorkommen.",
        example: "colou?r trifft color und colour"
      },
      {
        symbol: "Kombination",
        meaning: "Optionales Zeichen kann mit Klassen und Ankern kombiniert werden.",
        example: "^[0-9]{4}[0-9]?$ als Idee für 4 oder 5 Ziffern"
      }
    ],
    tasks: [
      {
        briefing:
          "Die Zielperson nutzt in Mails zwei Schreibvarianten ihres Alias.",
        prompt:
          "Finden Sie nur color und colour, aber keine anderen Varianten.",
        evidenceText:
          "Aliasliste: color | colour | colouur | colors | Color | color",
        tests: {
          shouldMatch: ["color", "colour"],
          shouldNotMatch: ["colouur", "colors", "Color"]
        },
        hint: "Nur ein einzelnes Zeichen soll optional sein.",
        solution: "^colou?r$"
      },
      {
        briefing:
          "Ein Aktenzeichen liegt in zwei zulässigen Längen vor.",
        prompt:
          "Finden Sie ausschließlich vier- oder fünfstellige Zahlen.",
        evidenceText:
          "Aktenzeichen: 1234 | 12345 | 123 | 123456 | 12a45 | 8034",
        tests: {
          shouldMatch: ["1234", "12345"],
          shouldNotMatch: ["123", "123456", "12a45"]
        },
        hint: "Vier Ziffern sind Pflicht, die fünfte ist optional.",
        solution: "^[0-9][0-9][0-9][0-9][0-9]?$"
      }
    ]
  },
  {
    id: 4,
    title: "Trainings-Akte 04 - Variable Spuren",
    topic: "Wiederholung mit *",
    explanation:
      "Zeugenaussagen und Chatprotokolle enthalten oft unklare Wiederholungen. Mit * erfassen Sie Muster, bei denen ein Zeichen beliebig oft - auch gar nicht - auftauchen kann.",
    symbolGuide: [
      {
        symbol: "*",
        meaning: "Das Zeichen davor darf beliebig oft vorkommen, auch 0-mal.",
        example: "ha* trifft h, ha, haa"
      },
      {
        symbol: "[0-9]*",
        meaning: "Beliebig viele Ziffern, auch keine.",
        example: "^#[0-9]*$ trifft # und #123"
      }
    ],
    tasks: [
      {
        briefing:
          "In einer Sprachnotiz ist ein Ausruf unterschiedlich lang protokolliert.",
        prompt:
          "Finden Sie nur Formen wie h, ha, haa, haaa usw.",
        evidenceText:
          "Transkript: h | ha | haaaaa | hh | ah | haab | ha",
        tests: {
          shouldMatch: ["h", "ha", "haaaaa"],
          shouldNotMatch: ["hh", "ah", "haab"]
        },
        hint: "Das h ist fest, nur das folgende Zeichen darf beliebig oft wiederholt werden.",
        solution: "^ha*$"
      },
      {
        briefing:
          "Beweisnummern sind mit # markiert, danach können Ziffern folgen.",
        prompt:
          "Finden Sie nur Einträge, die mit # beginnen und danach ausschließlich Ziffern enthalten (auch keine Ziffer erlaubt).",
        evidenceText:
          "Beweisnummern: # | #7 | #12345 | 7# | #12a | ##1 | #42",
        tests: {
          shouldMatch: ["#", "#7", "#12345"],
          shouldNotMatch: ["7#", "#12a", "##1"]
        },
        hint: "Nach # nutzen Sie eine Ziffernklasse mit beliebiger Wiederholung.",
        solution: "^#[0-9]*$"
      }
    ]
  },
  {
    id: 5,
    title: "Trainings-Akte 05 - Zahlenketten in Beweisen",
    topic: "Pflicht-Wiederholung mit +",
    explanation:
      "Bei Kontonummern, Rufnummern und Referenzcodes muss mindestens ein Zeichen vorhanden sein. Mit + erzwingen Sie eine oder mehr Wiederholungen.",
    symbolGuide: [
      {
        symbol: "+",
        meaning: "Das Zeichen davor muss mindestens einmal vorkommen.",
        example: "[0-9]+ trifft 1 und 987 - nicht leer"
      },
      {
        symbol: "Kombination",
        meaning: "Mit + können Pflichtteile in Benutzerkennungen modelliert werden.",
        example: "^@[a-z]+$ trifft @max - nicht @"
      }
    ],
    tasks: [
      {
        briefing:
          "Ein Zahlenfeld darf nicht leer sein und soll nur Ziffern enthalten.",
        prompt:
          "Finden Sie ausschließlich Zahleneinträge mit mindestens einer Ziffer.",
        evidenceText:
          "Datenfeld: 1 | 987 | 000 |  | 12a | a12 | 9",
        tests: {
          shouldMatch: ["1", "987", "000"],
          shouldNotMatch: ["", "12a", "a12"]
        },
        hint: "Verwenden Sie eine Ziffernklasse mit mindestens einer Wiederholung.",
        solution: "^[0-9]+$"
      },
      {
        briefing:
          "Interne Kontakt-Aliasse folgen einem festen Aufbau mit @ am Anfang.",
        prompt:
          "Finden Sie nur Aliasnamen im Format @name mit mindestens einem Kleinbuchstaben.",
        evidenceText:
          "Aliasliste: @max | @anna | @ | max | @Tom | @leo",
        tests: {
          shouldMatch: ["@max", "@anna"],
          shouldNotMatch: ["@", "max", "@Tom"]
        },
        hint: "Das @ ist fest, danach folgt eine Kleinbuchstabenfolge mit Pflichtlänge.",
        solution: "^@[a-z]+$"
      }
    ]
  },
  {
    id: 6,
    title: "Trainings-Akte 06 - Exakte Treffer",
    topic: "Anker ^ und $",
    explanation:
      "In der Forensik zählen exakte Treffer. Mit ^ und $ stellen Sie sicher, dass ein kompletter Eintrag passt - nicht nur ein Teil davon.",
    symbolGuide: [
      {
        symbol: "^",
        meaning: "Markiert den Anfang des Strings.",
        example: "^Hallo trifft Hallo Welt"
      },
      {
        symbol: "$",
        meaning: "Markiert das Ende des Strings.",
        example: "Welt$ trifft Hallo Welt"
      },
      {
        symbol: "^...$",
        meaning: "Prüft den gesamten String exakt.",
        example: "^AB12$ trifft nur AB12"
      }
    ],
    tasks: [
      {
        briefing:
          "Ein Beweismittel ist nur mit einem einzigen exakten Code gültig.",
        prompt:
          "Finden Sie ausschließlich den exakten Code AB12.",
        evidenceText:
          "Code-Spur: AB12 | XAB12 | AB123 | ab12 | AB12",
        tests: {
          shouldMatch: ["AB12"],
          shouldNotMatch: ["XAB12", "AB123", "ab12"]
        },
        hint: "Verankern Sie den Beginn und das Ende des gesamten Eintrags.",
        solution: "^AB12$"
      },
      {
        briefing:
          "Ein Kommunikationsmerkmal hat einen festen Anfang und ein festes Ende.",
        prompt:
          "Finden Sie Einträge, die mit info beginnen und mit de enden.",
        evidenceText:
          "Kommunikation: infode | info123de | info--de | xinfode | infoDE | deinfo",
        tests: {
          shouldMatch: ["infode", "info123de", "info--de"],
          shouldNotMatch: ["xinfode", "infoDE", "deinfo"]
        },
        hint: "Nutzen Sie die Anker für Anfang und Ende sowie eine freie Zeichenfolge dazwischen.",
        solution: "^info.*de$"
      }
    ]
  },
  {
    id: 7,
    title: "Einsatz-Akte 07 - Der echte Fall",
    topic: "Kombination im Beweismittel-Dump",
    explanation:
      "Das Training ist abgeschlossen. Jetzt arbeiten Sie im echten Fall: In einem langen, unübersichtlichen Beweismittel-Auszug müssen Sie vier zentrale Spurenarten zuverlässig finden.",
    symbolGuide: [
      {
        symbol: "E-Mail",
        meaning: "Kontakte in digitaler Kommunikation.",
        example: "max@schule.de"
      },
      {
        symbol: "Telefon",
        meaning: "Nummern im Format +49 30 1234567 oder 030 9876543.",
        example: "+49 30 1234567"
      },
      {
        symbol: "Datum",
        meaning: "Datumsangaben im Format TT.MM.JJJJ.",
        example: "14.03.2026"
      },
      {
        symbol: "URL",
        meaning: "Web-Adressen mit http:// oder https://.",
        example: "https://archive.example.org/case/17"
      }
    ],
    tasks: [
      {
        id: "emails_and_phones",
        briefing:
          "Teil 1 des echten Falls: Erstkontakte und Kommunikationskanäle isolieren.",
        prompt:
          "Bestimmen Sie je einen Regex für E-Mail-Adressen und Telefonnummern. Das Telefonformat soll +49 30 1234567 sowie 030 9876543 erfassen.",
        evidenceText: caseEvidence,
        multiRegex: [
          {
            key: "email",
            label: "Regex für E-Mail-Adressen",
            solution: "[a-z0-9._]+@[a-z]+\\.[a-z]{2,}",
            tests: {
              shouldMatch: ["l.mayer@campus.org", "team@einsatz.de", "helper_2@service.net"],
              shouldNotMatch: ["invalid@@mail.de", "max@schule", "Name@schule.de"]
            },
            hint: "Lokaler Teil + @ + Domain + Punkt + Endung. Kleinbuchstaben und Ziffern reichen hier aus."
          },
          {
            key: "phone",
            label: "Regex für Telefonnummern",
            solution: "(?:\\+49\\s\\d{2}\\s\\d{6,8}|0\\d{2,4}\\s?\\d{6,8})",
            tests: {
              shouldMatch: ["+49 30 1234567", "030 9876543", "017612345678"],
              shouldNotMatch: ["040 12", "12345", "+49-30-123"]
            },
            hint: "Nutzen Sie zwei Alternativen: internationale Schreibweise mit +49 und nationale mit führender 0."
          }
        ]
      },
      {
        id: "dates_and_urls",
        briefing:
          "Teil 2 des echten Falls: Zeitachse und digitale Bewegungen rekonstruieren.",
        prompt:
          "Bestimmen Sie je einen Regex für Datumsangaben (TT.MM.JJJJ) und URLs (http/https).",
        evidenceText: caseEvidence,
        multiRegex: [
          {
            key: "date",
            label: "Regex für Datumsangaben",
            solution: "(?:0[1-9]|[12][0-9]|3[01])\\.(?:0[1-9]|1[0-2])\\.[0-9]{4}",
            tests: {
              shouldMatch: ["14.03.2026", "15.03.2026", "31.12.2025"],
              shouldNotMatch: ["2026-03-14", "14/03/2026", "32.01.2026"]
            },
            hint: "Tag und Monat jeweils mit Punkt trennen und den Wertebereich begrenzen."
          },
          {
            key: "url",
            label: "Regex für URLs",
            solution: "https?:\\/\\/[a-z0-9.-]+(?:\\/[\\w\\-./?=&%]*)?",
            tests: {
              shouldMatch: ["https://archive.example.org/case/17", "http://intranet.polizei.local/files", "https://ops.example.io"],
              shouldNotMatch: ["www.keine-vollstaendige-url.de", "ftp://server.local", "http//fehlt-doppelpunkt.de"]
            },
            hint: "Starten Sie mit http oder https und einem korrekt escaped // ."
          }
        ]
      }
    ]
  }
];
