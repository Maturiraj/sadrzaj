# Maturiraj/sadrzaj

Sadržaj predmeta i ispita, uključujući rješenja koja ostaju na poslužitelju.

Ovo je modul aplikacije Maturiraj. Paketi, okvir i zaključane verzije modula su u [app](https://github.com/Maturiraj/app), koji mora biti kloniran pokraj ovog repozitorija, na grani `plan/v1-integracija`.

## Opseg

- Mape: `content/bio/`, `content/discere/`, `content/eng/`, `content/learning/`, `content/simulator/`, `content/soc/`, `lib/data/bio/`, `lib/data/eng/`, `lib/data/soc/`.
- Pojedinačne datoteke: `lib/data/pojmovi.js`, `lib/data/subjectCategories.js`, `lib/data/subjects.js`, `scripts/distraktori-extract.mjs`, `scripts/distraktori-merge.mjs`, `scripts/gen-distractors.mjs`.
- Uvoz `@/...` može voditi u drugi modul. Vlasnika pokazuje `../app/integration/ownership.json`, a tuđu datoteku mijenjaj u njezinu repozitoriju.
- `content/` je javan i ne smije sadržavati rješenja. Ona idu u `lib/data/<predmet>/secrets/`.
- Novo pitanje iz sociologije dobiva i objašnjenje (`exp`) u `secrets/`. Bez njega simulator za svaki klik poziva AI.
- Generirane datoteke za Discere ne uređuj ručno: generator je `scripts/gen-discere-exams.mjs` u modulu `ispiti`.

## Provjera

Jednom pokreni `npm ci` u `../app`, zatim iz ovog repozitorija:

```
node ../app/scripts/integration/provjeri-modul.mjs sadrzaj
```

- Bez područja pokreće sve testove aplikacije.
- `--dev` pokreće aplikaciju i prati izmjene.

## Rad

- Jedan zadatak, jedna grana (`feat/`, `fix/` ili `chore/`), PR prema `main`. Ne spajaj bez izričitog zahtjeva.
- PR se spaja opcijom *Create a merge commit*, jer `app` pamti točan commit.
- Nakon spajanja `app` preuzima verziju: `npm run sastavi -- --zakljucaj sadrzaj` i PR u `app`.
- Traži simbol (`rg -l`), zatim čitaj samo potreban raspon redaka.
- `.rgignore` iz pretrage izostavlja velik sadržaj. Kad mijenjaš sadržaj, dodaj `--no-ignore` i usku putanju.
