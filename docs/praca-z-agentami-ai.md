# Praca z agentami AI — referencja procesu

Jak prowadzę projekt automatyki (PLC + HMI) z Claude Code i subagentami: od planu, przez tablicę kanban i mockupy, po cykl wykonania i wizualizacje. Przykład: linia paletyzacji (firma z branży produkcji opakowań/palet) — trzy podmaszyny, dwa panele HMI, wymiana danych PLC–PLC po Modbus TCP.

Opis dotyczy sposobu pracy, nie autorstwa kodu klienta. Nazwy klientów, hasła i adresy pozostają poza repozytorium.

## 1. Planowanie zadań

- Plan działania jako dokument w repo projektu (`Dokumentacja/Plan_dzialania/…md`): podmaszyny, sygnały IO, sekwencje, decyzje i **założenia do potwierdzenia** z konstruktorem.
- Rozbicie na GitHub Issues: **issue parasolowe → etap = milestone (M1…M8) → sub-issue na każdy punkt**. W przykładzie ~70 zadań.
- Etykiety stanu: `TODO` → `WORK IN PROGRESS` → `TEST`. Issue zamyka wyłącznie człowiek po sprawdzeniu.
- Projekt organizacji (GitHub Projects): kolumny Todo / Work in progress / Done oraz roadmapa dnia (pola Start / Koniec / Godziny, bloki 08:00–16:00).

## 2. Subagenci

- Główna sesja = koordynator: dzieli pracę, pilnuje zależności, weryfikuje wyniki.
- Subagent dostaje wąski brief: jedno issue, pliki, kryterium „gotowe”. Niezależne zadania idą równolegle, zadania na tych samych plikach — po kolei.
- Dobór modelu do zadania (lżejszy do odczytu/inwentaryzacji, mocniejszy do logiki sterowania).
- Raport subagenta to nie dowód: koordynator sprawdza diff i kompilację przed zmianą statusu.

## 3. Kanban na żywo

- Lokalna tablica kanban (Vite + PostgreSQL na localhost) pokazuje, **który agent pracuje nad którą kartą**.
- Karta = issue GitHub (id = numer issue). Skrypt synchronizuje stan z GitHub i ustawia kolumnę, nazwę agenta, model i komunikat.
- Mapowanie: WORK IN PROGRESS → Implement, TEST → Test, zamknięte → Done.

## 4. Mockup HMI

- Przed programowaniem paneli powstaje klikalny mockup ekranów (artefakt HTML generowany skryptem z planu).
- Mockup ustala nawigację, ekrany ręczne, alarmy, ekrany surowego IO / IoForce dla każdej podmaszyny — i jest zatwierdzany zanim powstanie projekt HMI.

## 5. Cykl pracy

1. Issue → `WORK IN PROGRESS`, karta → Implement (z nazwą agenta).
2. Implementacja (PLC Structured Text / ekrany HMI) przez subagenta.
3. Weryfikacja: kompilacja projektu w narzędziu producenta sterownika, przegląd diffu.
4. Lokalny commit po każdej zakończonej zmianie; push tylko na wyraźne polecenie.
5. Issue → `TEST`, karta → Test. Uruchomienie na obiekcie i zamknięcie — człowiek.
6. Na końcu: zadanie spinające cykl całej linii (handshake między maszynami).

## 6. Wizualizacje

- Diagramy przepływu sygnałów i sekwencji, schematy sterowania (nadrzędny → PLC → sieć → urządzenia).
- Mockupy HMI i podglądy SCADA jako artefakty HTML do szybkiej akceptacji.
- Raporty postępu z tablicy kanban i z GitHub Projects.

## Zasady

- Instrukcje i pamięć projektu (CLAUDE.md / AGENTS.md, notatki pamięci) utrzymują reguły między sesjami.
- Bez haseł w Git (osobny niesynchronizowany katalog).
- AI przyspiesza planowanie, dokumentację i powtarzalny kod; odpowiedzialność za logikę maszyny i bezpieczeństwo pozostaje po stronie inżyniera.
