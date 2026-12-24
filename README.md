# Lattis Free

A free home page for AI platforms and developer tools, built with [Astro](https://astro.build). You can edit it by hand or with an AI tool such as Claude Code, Cursor or Codex.

![The Lattis home page in light and dark](.github/preview.webp)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FLoonis-product%2Flattis-free&project-name=lattis-free&repository-name=lattis-free)

Live demo: https://lattis-free.vercel.app

## What you get

- One complete home page with 13 sections, from the hero to questions and answers
- Light and dark mode, with a switch in the header
- Layouts for computer, tablet and phone
- Motion that turns off for people who prefer less of it
- Short guides for AI tools: `CLAUDE.md`, `AGENTS.md` and `DESIGN.md`

## Start in three steps

You need [Node.js](https://nodejs.org) 22.23.4 or newer.

1. Get the files: press **Use this template** or **Code** on GitHub, or use the Vercel button above.
2. Run `npm install`, then `npm run dev`, in the project folder.
3. Open http://localhost:4321. Then edit the files yourself, or open the folder in your AI tool and write: "Change this to my company."

`npm run build` makes the finished site in `dist/`. You can host it anywhere.

## Good to know

- All names, numbers, quotes and customers on the page are samples. Replace them before you publish.
- The email form sends nothing yet, and says so. Add your form address to `formEndpoint` in `src/site.config.json`. Formspree, Getform and Basin work.
- Links to pages that this version does not have lead to `/full-template`. Point them to your own pages, then delete that page.
- The label in the corner, the strip above the footer and the "Pages" menu show what the full template has. Remove them before you publish: `AGENTS.md`, step 8, says where they are.
- To change the brand color everywhere, also in the pictures, run `npm run recolor -- "#0b6e4f"` with your own color.

## The full template

This is the home page of Lattis, a template designed by people at Loonis. The full version has 14 pages, 3 home page layouts, 3 product page layouts and 6 color themes. It costs $89 once. [See the full Lattis template](https://loonis.co/templates/lattis?utm_source=github&utm_medium=free-demo&utm_campaign=lattis).

## License

Free for your own and client websites, also commercial ones. You can't sell or share it as a template or theme. Read [LICENSE.md](LICENSE.md).
