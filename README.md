# PDF Editor

Prosty edytor PDF w przeglądarce, pozwalający na:

- Dodawanie plików PDF

- Podgląd stron w formie kafelków

- Usuwanie stron

- Dodawanie pustych stron

- Przeciąganie i sortowanie stron

- Zapis zmodyfikowanego PDF

## Screenshot

<img width="1530" height="865" alt="Screenshot from 2025-11-23 19-03-53" src="https://github.com/user-attachments/assets/18c41c18-12f6-4e2e-8396-bd9cd9f53d47" />

## Instalacja

1. **Sklonuj repozytorium:**

```bash
git clone https://github.com/kapuscinskimateusz/pdf-editor.git
cd pdf-editor
```
2. **Zainstaluj zależności:**

```bash
npm install
```

3. **Uruchom serwer deweloperski:**

```bash
npm run dev
```
3. **Otwórz aplikację w przeglądarce:**

- Domyślnie pod: http://localhost:5173
- Teraz możesz przeciągać pliki PDF, edytować strony i zapisywać zmodyfikowane PDF.

## Struktura projektu

```
pdf-editor/
├─ public/
│ └─ favicon.ico # Favicon aplikacji
├─ src/
│ ├─ components/ # Komponenty UI
│ ├─ lib/ # Pliki konfiguracyjne i zewnętrzne biblioteki
│ ├─ styles/ # Pliki CSS odpowiadające za wygląd aplikacji
│ ├─ utils/ # Pomocnicze funkcje i narzędzia używane w wielu miejscach aplikacji
│ ├─ constants.ts # Stałe zmienne, np. wysokość/szerokość pustej strony PDF
│ └─ main.ts # Punkt wejścia aplikacji
│ └─ state.ts # Globalny stan aplikacji
├─ index.html # Struktura HTML
├─ package.json # Konfiguracja projektu
└─ README.md # Dokumentacja
```

## Technologie

- HTML, CSS
- TypeScript
- PDF.js
- pdf-lib
- Sortable.js

## Autor

Mateusz Kapuściński

## Licencja

MIT
