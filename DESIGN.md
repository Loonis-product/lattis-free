# Lattis Free: design

White pages, near-black panels and one cobalt accent. Precise and calm, made for technical products.

## Color roles

Sections read roles, never colors. Dark mode and dark panels swap the values of the same roles.

| Role | Light | Dark | Use |
|---|---|---|---|
| `--role-page` | #ffffff | #09090b | Page background |
| `--role-surface` | #f5f5f7 | #121216 | Cards |
| `--role-ink` | #111114 | #f2f2f0 | Headlines, main buttons |
| `--role-ink-muted` | #5f5f69 | #9a9aa1 | Longer text |
| `--role-ink-soft` | #6b6b75 | #8c8c96 | Small text |
| `--role-line` | #dedee4 | #26262d | Borders |
| `--role-accent` | #3b63e6 | #9db7ff | Links, the second part of a headline |

One accent color. Do not add a second one. `npm run recolor -- "#0b6e4f"` sets your own: it makes a tone for light mode and a paler one for dark mode, both readable as text.

## Type

- Geist for headlines and text, Geist Mono for small labels, code and numbers in panels.
- Headline classes: `heading-style-h2` for the hero, `heading-style-section` for sections, `heading-style-h4` for small titles.
- Text classes: `text-size-large`, `text-size-medium`, `text-size-small`.
- One `h1` on the page. Section headlines are `h2`.
- A headline has two parts. The second one is in the accent color: `<span class="heading-accent">`.

## Shape and space

- Cards have 24 px corners. Buttons are full pills.
- Section content sits in `padding-global`, then `container-default`.
- One main button and one secondary button at most in a group: `button`, `button is-secondary`.

## Pictures

- Pixel backgrounds in the accent family, a glowing sphere, clean product screens. No stock photos of people at laptops.
- `npm run recolor` changes the backgrounds, the sphere and the icons together with the accent color.

## Writing

- Short and concrete. Say what the product does, then for whom.
- Headlines up to 8 words, lead texts up to 25.
- Use real numbers from the owner, with their unit. No number is better than an invented one.
- No hype words such as revolutionary, seamless or cutting-edge.
