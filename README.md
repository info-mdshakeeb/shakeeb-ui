# shakeeb/ui

React components for navigating long conversations and pages, and for comparing work schedules. Add them to your project with the shadcn CLI and edit them as your own code.

[Documentation and live examples](https://mdshakeeb.vercel.app/docs)

| Component | What it does |
| --- | --- |
| [Chat Minimap](https://mdshakeeb.vercel.app/docs/components/chat-minimap) | Preview and jump between turns in a long conversation. |
| [Page Ruler](https://mdshakeeb.vercel.app/docs/components/page-ruler) | Track reading progress and jump to any section. |
| [Working Hours](https://mdshakeeb.vercel.app/docs/components/working-hours) | Find shared working hours across two time zones. |

## Install

You need a React project with Tailwind CSS and a `components.json` file. To create one, run `npx shadcn@latest init`.

```sh
npx shadcn@latest add https://mdshakeeb.vercel.app/r/page-ruler.json
```

Replace `page-ruler` with `chat-minimap` or `working-hours` to add another component.

To install by name, add the registry to `components.json`:

```json
{
  "registries": {
    "@shakeeb": "https://mdshakeeb.vercel.app/r/{name}.json"
  }
}
```

```sh
npx shadcn@latest add @shakeeb/page-ruler
```

## Source

- [`registry.json`](registry.json) lists the components.
- [`registry/ui`](registry/ui) has the source of each component.
- [`registry/examples`](registry/examples) has the examples from the documentation.

## License

[MIT](LICENSE)
