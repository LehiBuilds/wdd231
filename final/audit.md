# Page Audit Errors & Warnings (`habits.html`)

## Critical Errors (❌)

1. **W3C HTML Validation (2 Errors Found)**
   * **Details:** The HTML document has 2 validation errors. Check the [HTML Validation Service Report on w3.org](https://validator.w3.org/check?verbose=1&uri=https%3A%2F%2Flehibuilds.github.io%2Fwdd231%2Ffinal%2Fhabits.html) for the exact line numbers and descriptions.

2. **CSS Statistics & Repeated Rules**
   * **High Counts:** Total Selectors (`261`), Total Rules (`218`), and Total Declarations (`824` — exceeds the recommended 250 limit for a 3–5 page site).
   * **Repeated Top-Level Rules (3):** The following selectors are defined multiple times outside of `@media` queries and need to be consolidated:
     * `.form-field` (Rules `#71` and `#204`)
     * `.form-field input, .form-field select, .form-field textarea` (Rules `#73` and `#205`)
     * `.form-field textarea` (Rules `#74` and `#207`)

---

## Warnings & Review Items (⚠️ / ➡️)

* **CSS Repeated Declarations (10 total):**
  * **Within the same rule:** `.measurement-popover` declares `max-height: calc(100vh - 32px)` and then immediately overrides it with `max-height: calc(100dvh - 32px)`.
  * **Across rules:** The duplicate `.form-field` rules repeat identical properties (`display`, `gap`, `width`, `border`, `border-radius`, `background`, `color`, `font`, and `resize`). Notably, `border-radius` is declared as `var(--r-sm)` in Rule `#73` and `8px` in Rule `#205`.
* **Multiple CSS Color Types:** Mixing `rgb`, `var`, `named`, and `hex` values instead of standardizing the color approach.
* **No `<img>` Elements Found:** The audit notes `No images found on this page` under the `<body>` section.
* **JavaScript `fetch()` and `async / await`:** Neither was detected on `habits.html` (acceptable if those requirements are met on another page of the site).
* **Content Review Needed (`➡️`):** Manually verify `<title>`, `Meta Description`, `Meta Author`, `og:title`, `og:description`, and `<h1>` (`This Week`), and verify color contrast and zero console errors in DevTools.