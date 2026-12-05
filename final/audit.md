# Page Audit: WDD 231 – W06 – Final Project

- **Page:** https://lehibuilds.github.io/wdd231/final/contact.html
- **Repository:** https://github.com/lehibuilds/wdd231

---

## Naming Conventions
- **images Folder:** ✅ Pass (A subfolder named `images` is required.)
- **styles Folder:** ✅ Pass (A subfolder named `styles` is required.)
- **scripts Folder:** ✅ Pass (A subfolder named `scripts` is required.)
- **Files:** ✅ Pass (All file names follow the course's naming conventions.)

---

## HTML Document
- **W3C HTML Validation:** ✅ Pass (No HTML validation errors were found.)
- **doctype:** ✅ Pass (`<!DOCTYPE html>` is the first line of the document.)
- **`<html>`:** ✅ Pass (Enclosing `<html>` element with `lang` attribute found.)
- **`<head>`:** ✅ Pass (Enclosing `<head>` element found before `<body>`.)
- **`<body>`:** ✅ Pass (Enclosing `<body>` element found after `</head>` and before `</html>`.)
- **Lowercase HTML tags:** ✅ Pass
- **HTML attribute spacing:** ✅ Pass (No spaces around `=` in attributes.)

---

## `<head>` Elements
- **Meta Charset:** ✅ Pass (`<meta charset="UTF-8">`)
- **Meta Viewport:** ✅ Pass (`<meta name="viewport" content="width=device-width, initial-scale=1.0">`)
- **`<title>`:** ➡️ Review (`Contact | My Habit` — meets basic content requirements)
- **Meta Description:** ➡️ Requires Content Review (`Send a note or request support for the My Habit tracker.` — 56 characters; 50–160 required)
- **Meta Author:** ❌ Issue (`Lehi` — 4 characters; may not be a full student name)
- **Favicon:** ✅ Pass (`images/favicon.svg`)
- **`og:title`:** ❌ Issue (`Contact | My Habit` — 18 characters; must be between 25 and 60 characters)
- **`og:description`:** ➡️ Requires Content Review (`Send feedback or ask for support with your My Habit tracker.` — 60 characters; 50–160 allowed)
- **`og:image`:** ❌ Issue (`https://lehibuilds.github.io/my-plan/images/habits-view-desktop-wireframe.png` — Image does not exist, is not reachable, or is not a valid image)
- **`og:url`:** ✅ Pass (`https://lehibuilds.github.io/my-plan/contact.html`)

---

## `<body>` Elements
- **Semantic Elements Used:** 7 different types (`<section>` ×2, `<footer>` ×1, `<h1>` ×1, `<header>` ×1, `<main>` ×1, `<nav>` ×1, `<p>` ×1)
- **`<main>`:** ✅ Pass (Found exactly 1 `<main>` element.)
- **Page Structure:** ✅ Pass (Found 1 `<header>` and 1 `<footer>` element.)
- **Navigation Links:** ✅ Pass (Found 4 `<a>` elements.)
- **`<h1>`:** ✅ Pass (`Send a note` — exactly 1 `<h1>` element.)
- **Images:** ⚠️ Warning (No images found on this page.)
- **Responsive Design:** ✅ Pass (Found 7 media queries in CSS.)

---

## CSS
- **CSS Files Referenced:**
  - `styles/styles.css`
  - `styles/large.css`
- **Google Fonts API:** ✅ Pass (Found 2 Google Fonts stylesheet links and required `preconnect` links; no `@import` used. Families: `Google Sans`, `Material Symbols...`)
- **W3C CSS Validation:** ✅ Pass (No CSS validation errors found; 6 warnings found.)
- **Inline Styles:** ✅ Pass (No `style` attributes found.)
- **Embedded Styles:** ✅ Pass (No `<style>` tags found.)
- **CSS Frameworks:** ✅ Pass (No frameworks detected.)
- **`!important`:** ❌ Issue (Found 3 uses of `!important` in CSS; not allowed.)
- **CSS Statistics:** ❌ Issue / ⚠️ Warnings
  - **Total Selectors:** 106
  - **Total Rules:** 90
  - **Total Declarations:** 332 (⚠️ High — over 250 declarations)
  - **Color Types Used:** `rgb`, `hex`, `var`, `named` (⚠️ Multiple color types used; consider standardizing)
  - **Repeated Top-Level Rules (14):**
    - `:root` (rules #1, #2, #71)
    - `body` (rules #4, #73)
    - `.icon` (rules #10, #84)
    - `.container, .topbar__inner` (rules #12, #74)
    - `.container` (rules #13, #75)
    - `.topbar__nav` (rules #17, #48)
    - `.topbar__nav-link` (rules #25, #50)
    - `.page` (rules #30, #76)
    - `.page-head` (rules #32, #77)
    - `.button` (rules #41, #82)
    - `.page-head h1` (rules #44, #78)
    - `.eyebrow` (rules #46, #79)
    - `.footer` (rules #47, #85)
    - `.button--danger` (rules #61, #67)
  - **Repeated Declarations Across Multiple Rules (22):**
    - `.button--danger` → `color`: `var(--error)` (#61) vs `var(--danger)` (#67)
    - `:root` → `color-scheme`: `light` (#2, #71)
    - `body` → `background`: gradient (#4) vs `var(--bg)` (#73)
    - `body` → `color`: `var(--text)` (#4, #73)
    - `body` → `font-size`: `var(--fs-md)` (#4, #73)
    - `.container, .topbar__inner` → `width`: `100%` (#12, #74)
    - `.container, .topbar__inner` → `max-width`: `var(--content-max-width)` (#12, #74)
    - `.page-head` → `display`: `flex` (#32, #77)
    - `.page-head` → `align-items`: `center` (#32, #77)
    - `.page-head` → `justify-content`: `space-between` (#32, #77)
    - `.page-head` → `gap`: `16px` (#32) vs `var(--space-4)` (#77)
    - `.page-head h1` → `font-size`: `var(--fs-xl)` (#44) vs `var(--fs-page)` (#78)
    - `.page-head h1` → `font-weight`: `var(--fw-semibold)` (#44, #78)
    - `.page-head h1` → `line-height`: `1.2` (#44, #78)
    - `.page-head h1` → `letter-spacing`: `-0.02em` (#44) vs `-.025em` (#78)
    - `.eyebrow` → `color`: `var(--text-muted)` (#46, #79)
    - `.eyebrow` → `font-size`: `var(--fs-sm)` (#46) vs `var(--fs-micro)` (#79)
    - `.button` → `font-weight`: `var(--fw-semibold)` (#41) vs `var(--fw-medium)` (#82)
    - `.icon` → `font-size`: `var(--icon-md)` (#10, #84)
    - `.footer` → `padding`: `24px 0 40px` (#47) vs `var(--space-5) 0 var(--space-7)` (#85)
    - `.footer` → `color`: `var(--text-muted)` (#47, #85)
    - `.footer` → `font-size`: `var(--fs-xs)` (#47, #85)

---

## JavaScript
- **JavaScript Practices:** ✅ Pass (All JS in external files; no inline handlers, `document.write()`, or jQuery.)
- **Referenced JS Files:** ❌ Issue
  - `scripts/navigation.js` — ✓ File exists, ✓ Module, ✗ Location: `<body>` – end (typically expected in `<head>` with `defer` or `type="module"`)
- **`fetch()`:** ➡️ Not found on this page (May be on another page of the site.)
- **`async / await`:** ➡️ Not found on this page (May be on another page of the site.)
- **Error Handling (`try / catch`):** ➡️ Not found on this page (May be on another page of the site.)
- **ES Modules (`import` / `export`):** ➡️ Not found on this page (`import` and `export` missing; may be on another page of the site.)
- **`localStorage` (`setItem` / `getItem`):** ➡️ Not found on this page (May be on another page of the site.)
- **Modal Dialog (`<dialog>` / `showModal()`):** ➡️ Not found on this page (May be on another page of the site.)
- **Event Listeners (`addEventListener()`):** ✅ Pass (Found in the page's JavaScript.)