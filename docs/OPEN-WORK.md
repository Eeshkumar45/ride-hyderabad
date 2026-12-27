# Open work

State: 27 December 2026. Pick something, and say so in an issue so that two people do not do the same. What is guessed in the game is listed in [GUESSES.md](GUESSES.md).

## Good first tasks

No deep knowledge of the code needed.

- **Read the Telugu, Hindi and Dakhni lines.** No native speaker has read them. They are in `src/game/`, `src/people/quarrel.ts`, `src/ui/moments.ts` and, on boards and signs, `src/props/art.ts`; background in `docs/research/street/chatter.md`.
- **Report wrong names, colours and shop fronts** on streets you know. Most colours of ordinary houses, the adverts, and shop names that nobody has mapped are invented.
- **Mark the speed breakers.** None is mapped here, so all of them are guessed. Adding them to OpenStreetMap helps everybody.
- **Try it on your phone or computer** and report the device, the browser and what happened. No real iPhone or gamepad has been tried by the developers.
- **Try it on Linux or Windows** and correct the README where it is wrong.

## Rights

- **Replace shapes that were read from Apple Maps and Google Street View** with photos taken by contributors ([LICENSING.md](../LICENSING.md), "Known doubts"). One place at a time: photograph it, count storeys and bays, correct `docs/research/landmarks/<id>.json` and the model, and change the source.
- **Model the parked sedan, the cab, the loader and the player's cycle in code,** as the auto-rickshaw, the goods three-wheeler and the city bus already are (`tools/assets-vehicles-three.mjs`, `tools/assets-vehicles-bus.mjs`). Their sources can no longer be checked ([LICENSING.md](../LICENSING.md), "Known doubts").
- **Photograph a goods three-wheeler** from the front, the side and the back. Ours was modelled without one, so its cab and tray are a guess.

## Tests that fail

- `tests/build-detail.test.ts`, "every 7th building of the real city": ordinary buildings average more than 900 triangles near by.
- `tests/landmark-plan.test.ts`, "riding at 14 and 25 m/s": 484,000 triangles at 17.434825, 78.383517; the limit is 480,000.

The automatic check leaves out these two by name (`.github/workflows/check.yml`). Whoever repairs one takes its name out there.

## Speed

- The slowest one percent of frames takes 15 to 16 ms on an M4 Mac at the start and on the bridge. The goal is under 12.
- The first visit takes 13 to 17 s until the ride begins. The goal is 8.
- Memory: 614 to 1,041 MB of JavaScript heap were measured. The goal is under 500.

## Places

- Two building pits (Mindspace flyover, Sarath City) are level plots behind fences.
- Deloitte: the ground is too low, and the height of the second tower is unsure. The faces of Medicover are guessed.
- HSBC, Meenakshi Tech Park and Carelon are simple shapes. The long house of MG Residency is missing.
- Inorbit: the pit of the pond is not built. Aparna lacks its white window bands.
- The mouth of Dallas Centre Road falls 12 %. The depth of its cutting is calculated, not measured.
- Something solid still stands in a lane at Bhooja, the corner of the IKEA hall, Orion, Avance, the corner of the T-Hub site, Pakwan Grand on CR Rao Road, and the west gate of Cyber Gateway.
- More notes for some places: `docs/handover/`.

## Behaviour

- A vehicle that the sliding rider touches from the side stops dead (`squash()` in `src/traffic/sim.ts`).
- The light of a burning vehicle falls on the ground and the smoke, not on walls and cars.
- Drivers step out beside a door that stays shut.
- At the lowest quality, dark patches show on workers' safety vests.

## Tools

- **Baking from nothing is not written down.** The bake has only been run on one computer.
- Several tools assume macOS (`tools/*.sh` use zsh; screenshots start Chromium with Metal, see `tools/browser.mjs`).
