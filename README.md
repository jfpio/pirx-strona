# Pirx — manifest wychowania cyfrowego

Wersja demonstracyjna strony inicjatywy Pirx. Projekt to pięć stron HTML i wspólny skrypt JavaScript, bez frameworka i kompilacji.

- Strona: https://jfpio.github.io/pirx-strona/
- Repozytorium: https://github.com/jfpio/pirx-strona

## Uruchamianie lokalne

Po sklonowaniu repozytorium uruchom w jego katalogu:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Otwórz http://127.0.0.1:8000/. Zatrzymaj serwer przez Ctrl+C. Czcionki są pobierane z Google Fonts; bez internetu przeglądarka użyje czcionek zastępczych.

## Struktura

- `index.html` — manifest i strona główna.
- `drzewo-inicjatyw.html` — inicjatywy i ich szczegóły.
- `o-nas.html` — idea i załoga.
- `formularz.html` — demonstracyjny formularz dołączenia.
- `test.html` — quiz obliczający wynik w przeglądarce, bez zapisu wyników.
- `pirx-runtime.js` — wspólny mechanizm renderowania szablonów i obsługi interakcji. Musi pozostać obok stron HTML.
- `CZYTAJ-MNIE.txt` — oryginalna instrukcja autorki; opisuje otrzymaną wersję.

Style, szablony i logika poszczególnych stron znajdują się w ich plikach HTML. Część treści, np. dane inicjatyw, jest powielona między stronami — przy zmianach sprawdzaj obie wersje.

## Praca zespołowa

1. Sklonuj repozytorium; bez uprawnień zapisu najpierw utwórz fork.
2. Utwórz osobną gałąź, np. `git switch -c zmiana/opis`.
3. Wprowadź zmiany i sprawdź je lokalnie na szerokim oraz wąskim ekranie.
4. Wyślij gałąź do GitHuba i otwórz pull request do `main`.
5. Po przeglądzie scal pull request. Zmiany na `main` automatycznie publikują się na GitHub Pages.

Pierwszy commit zawiera komplet siedmiu oryginalnych plików autorki bez zmian. Można je odtworzyć z historii Git. Nie dodano licencji; jej wybór wymaga ustalenia z właścicielami materiałów.

## Publikacja

GitHub Pages publikuje katalog główny gałęzi `main` (Settings → Pages → Deploy from a branch). Plik `.nojekyll` wyłącza przetwarzanie Jekyll. Linki względne pozwalają stronie działać pod `/pirx-strona/`. Nie ma własnej domeny ani backendu.

Po publikacji sprawdź status wdrożenia w GitHub Actions oraz publiczny adres strony. Aby wycofać błędną zmianę, utwórz commit odwracający ją (`git revert`) i opublikuj go przez pull request.

## Znane braki i ograniczenia

- Formularz jest prototypem: nie wysyła ani nie zapisuje danych; pokazuje jedynie przykładowe potwierdzenie. Nie wpisuj rzeczywistych danych osobowych.
- Quiz nie zapisuje wyników; odświeżenie strony rozpoczyna go od nowa.
- Zdjęcia grupy i załogi, zdjęcie papieża oraz okładka książki wymagają dostarczenia materiałów z prawami do publikacji.
- Kontakt, PDF manifestu, część osób, terminów i planów inicjatyw pozostają do uzupełnienia.
- Treści i odnośniki zewnętrzne wymagają przeglądu redakcyjnego przed uruchomieniem wersji docelowej.

Przed wydaniem sprawdzaj wszystkie podstrony, linki i kotwice, menu mobilne, rozwijanie tez, wybór inicjatyw, cały quiz oraz demonstrację formularza. W konsoli przeglądarki nie powinno być błędów JavaScript.
