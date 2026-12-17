# Among Unequals — an interactive guide

An interactive study guide to Hauser, Hilbe, Chatterjee & Nowak (2019),
"Social dilemmas among unequals", *Nature* 572, 524–527, and its Supplementary Information.

**Open the guide:** https://abdulrahman-jomaa.github.io/social-dilemmas-among-unequals/

## What is inside

- 14 chapters (primers, the paper, proofs, code, review) in 83 sections
- interactive figures and simulations, step-by-step derivations, quizzes and a final exam
- every section links to the exact page of the article or the SI
- progress is saved in your browser; light and dark themes

## The PDFs

The article PDFs are **not** included in this repository. Click **PDFs** in the guide and upload
the main article (20 pages) and the Supplementary Information (61 pages) once. Your browser keeps a
private copy (IndexedDB), nothing is uploaded to a server, and the page buttons then open the right page.

## Running locally

No build step. Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8765
```

Libraries: [KaTeX](https://katex.org) (MIT) and [PDF.js](https://mozilla.github.io/pdf.js/) (Apache-2.0), bundled in `vendor/`.
