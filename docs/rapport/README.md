# Compilation du rapport LaTeX

Le rapport principal se trouve dans ce dossier sous `main.tex`.

## Prérequis (Ubuntu/Debian)

```bash
sudo apt-get update
sudo apt-get install -y texlive-latex-base texlive-latex-extra texlive-lang-french texlive-fonts-recommended
```

## Compilation

Depuis ce dossier (`docs/rapport`) :

```bash
pdflatex -interaction=nonstopmode main.tex
pdflatex -interaction=nonstopmode main.tex
```

## Vérification rapide

```bash
ls -lh main.pdf
grep -E 'Output written on main.pdf \([0-9]+ pages' main.log | tail -n1
```

## Résultat actuel

- Fichier généré : `main.pdf`
- Taille observée lors de cette compilation : ~204 KB
- Nombre de pages : 19
- Warnings non bloquants observés :
  - `fancyhdr` : `\headheight` trop petit
  - `pdfTeX warning (ext4)` : identifiant de destination dupliqué pour `page.1`
  - Quelques `Overfull \hbox`

Aucune erreur critique de compilation n'a été détectée.
