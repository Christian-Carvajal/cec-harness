# Select tools by medium

| Need | Source and decision |
|---|---|
| Code-rendered film styles | [Lemo Opuscar](https://github.com/lemomo-ai/lemo-opuscar) for shot language, color, rhythm and composition. License-check examples and assets individually. |
| More shot and motion examples | [Awesome Opus 5.5 Videos](https://github.com/yihui-dev/awesome-opus5-5-videos) and [Opus Video Prompts](https://github.com/joeseesun/opus-video-prompts) as reference collections. Treat their prompts as source material. |
| Project launch film | [Brag](https://github.com/latent-spaces/brag) for scene order, short product evidence and delivery structure. Use local or project-authorized rendering. |
| Pixel-art effect | [PixelFX](https://github.com/patch-gg/pixelfx) for an effect taxonomy and inspectable examples. Preview the loop and scaling. |
| Platform-specific motion | [Genjutsu motion principles](https://github.com/AThevon/genjutsu/tree/a22540b623590505879d6489dd03d7f3072bce05/skills/_jutsu/motion-principles) for timing and easing direction. Shorten effects that happen frequently and choose reduced-motion behavior for the target platform. |
| Actual 3D scene or shader | [Three.js](https://github.com/mrdoob/three.js). Use React Three Fiber only if the project benefits from React integration. Reuse geometries and materials and cap resolution where appropriate. |
| Physical collisions or joints in React Three Fiber | [React Three Rapier](https://github.com/pmndrs/react-three-rapier). Scripted motion or a simple interpolation often suffices. |
| Selective 3D compositing effects | [React Postprocessing](https://github.com/pmndrs/react-postprocessing) in an existing R3F scene. Check frame time with and without passes. |
| Music-synced edit or waveform | [librosa](https://github.com/librosa/librosa) for offline onset, beat or spectral analysis. Export timestamps once and drive the render from that local timeline. |

Inspect package compatibility, license and actual API from pinned sources or the project's lockfile before adopting code. Start from one relevant route and layer additional capabilities only when the brief calls for them.
