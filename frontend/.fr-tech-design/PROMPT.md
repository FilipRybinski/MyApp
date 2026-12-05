# Prompt do wklejenia w Claude Code

Wklej poniższy tekst w Claude Code (uruchomionym w katalogu głównym projektu Angular).

---

W folderze `.fr-tech-design/` jest projekt graficzny aplikacji FR-TECH. Przeczytaj najpierw `.fr-tech-design/SPEC.md` i `.fr-tech-design/CHANGELOG.md`,
potem przejrzyj `theme/fr-tech-theme.css`, `assets/` i makiety w `mockups/` (to źródła makiet z własną składnią
szablonów – traktuj je wyłącznie jako referencję wyglądu i treści).

Zadanie: zaimplementuj ten projekt w tym repozytorium w Angularze z ZardUI i Tailwind CSS v4, zgodnie ze SPEC.md.

Zasady:
- Zanim zaczniesz pisać kod, sprawdź obecny stan projektu (wersja Angulara, czy są Tailwind i ZardUI) i przedstaw mi krótki plan
  podzielony na etapy z sekcji 7 SPEC.md. Poczekaj na moją akceptację.
- Realizuj po jednym etapie. Po każdym uruchom build (`ng build`) i lint, popraw błędy, pokaż podsumowanie zmian i poczekaj na „dalej”.
- Używaj komponentów ZardUI wszędzie, gdzie istnieją odpowiedniki (Button, Card, Badge, Input, Checkbox, Select, Switch, Tabs,
  Sheet/Drawer, Avatar, Separator). Nazwy i sposób dodawania komponentów sprawdź w dokumentacji ZardUI – nie zgaduj.
- Kolory tylko przez tokeny z motywu, bez wpisywania hex w komponentach.
- Teksty bierz dosłownie z makiet.
- Wszystko musi działać w trybie jasnym i ciemnym oraz na szerokościach 390, 768 i 1440 px.
