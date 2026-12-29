# Project icons

Give each project in the [Pi Roam](https://pi.dev/roam) sidebar its own icon and color, or your own logo.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="images/sidebar.png">
  <img src="images/demo.gif" width="860" alt="Giving three projects an icon from the sidebar's menu: an orange motorcycle, a blue truck, and an uploaded logo">
</picture>

## Install

```sh
pi-roam plugin install git:github.com/michal-dulik/pi-roam-project-icons
```

Or paste `git:github.com/michal-dulik/pi-roam-project-icons` into **Plugins → Add plugin**. Needs Pi Roam 1.12 or a
newer 1.x.

## Use

Right-click a project (or open its **⋯** menu) and pick **Icon and color…**. Changes apply as you click. To undo them,
pick the folder and the gray dot.

For a logo of your own, use **Upload image…**. Any image your browser can open works; a square one with little empty space
around it looks best. It is scaled down to 60 × 60 pixels and then offered for every project. **Remove image** deletes
it, and projects that used it show the folder again.

<img src="images/picker.png" width="640" alt="The picker: a row of colors above a grid of icons, the last one an uploaded image, and the buttons Upload image and Remove image">

## Good to know

- Your choices are yours alone. Other people on the same Pi see their own icons, and you see yours on every device.
- On a touch screen the sidebar shows a fold arrow where the icon would be. That is how Pi draws projects there.
- It works alongside plugins that add a count, a path or their own icons to projects. Theirs stay; an icon you chose is
  drawn over theirs, on that project only. Plugins that replace the whole sidebar may draw projects their own way.
- Someone invited to a single project, with no access to the rest of the Pi, can pick an icon but won't see it.
- Uploaded images are stored in your Pi and sent nowhere else.
- The interface is in English and Polish.

Missing an icon? [Material Symbols](https://fonts.google.com/icons) has thousands. Add one in `icons.ts` with its name in
`messages.ts`, or open an issue.

## Develop

```sh
npm install --ignore-scripts
npm run check
npm test        # needs Chrome or Chromium
```

To try your changes, run `pi-roam plugin install <this folder>` once, then `pi-roam apply` after each edit.

## License

[MIT](LICENSE). The icons are Google's Material Symbols, under Apache 2.0.
