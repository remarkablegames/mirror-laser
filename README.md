<p align="center">
  <img src="public/cover.jpeg" width="500" alt="Mirror Laser">
</p>

# Mirror Laser

[![release](https://img.shields.io/github/v/release/remarkablegames/mirror-laser)](https://github.com/remarkablegames/mirror-laser/releases)
[![build](https://github.com/remarkablegames/mirror-laser/actions/workflows/build.yml/badge.svg)](https://github.com/remarkablegames/mirror-laser/actions/workflows/build.yml)

💡 **Mirror Laser** is a grid-based puzzle game where you rotate mirrors to guide a beam to its target.

Play in your browser:

- [Wavedash](https://wavedash.com/games/mirror-laser)
- [itch.io](https://remarkablegames.itch.io/mirror-laser)
- [remarkablegames](https://remarkablegames.org/mirror-laser/)

Or download for desktop:

- [Windows](https://github.com/remarkablegames/mirror-laser/releases/latest/download/windows.zip)
- [macOS](https://github.com/remarkablegames/mirror-laser/releases/latest/download/macos.zip)
- [Linux](https://github.com/remarkablegames/mirror-laser/releases/latest/download/linux.zip)

Read the [blog post](https://remarkablegames.org/posts/mirror-laser/) or watch the [YouTube video](https://youtu.be/CMKm4zgg_D4).

## How to Play

The goal is to get every green core charged with a laser.

- **Blue mirrors** rotate 90° when clicked or tapped.
- **Purple splitters** split the beam in two (straight and to the side).
- **Gold mirrors** are fixed and cannot be rotated.
- **Red hazards** end the level on beam contact.
- **Walls** block the beam.
- **Green cores** absorb the beam.

## Controls

| Input                            | Action                                         |
| -------------------------------- | ---------------------------------------------- |
| Click / tap a mirror or splitter | Rotate it 90°                                  |
| `R`, **Reset**, or **Retry**     | Reset the level or retry after a hazard strike |
| `L` or **Levels**                | Open or close level select                     |
| `N` or **Next Level**            | Advance from the win screen                    |
| `Esc`                            | Close level select                             |
| **Replay**                       | Restart the current level from the win screen  |

## Features

- 10 handcrafted levels.
- Ambient background music and sound effects.
- Progress is saved in the browser.

## Credits

- [Sci-Fi Music](https://alkakrab.itch.io/free-sci-fi-music-2) by alkakrab
- [Pixel Combat](https://heltonyan.itch.io/pixelcombat) by Helton Yan & Beto Bezerra
- [Sound Effects](https://shapeforms.itch.io/shapeforms-audio-free-sfx) by Shapeforms
- [Inter](https://fonts.google.com/specimen/Inter) and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono)

## Prerequisites

[nvm](https://github.com/nvm-sh/nvm#installing-and-updating):

```sh
brew install nvm
```

## Install

Clone the repository:

```sh
git clone https://github.com/remarkablegames/mirror-laser.git
cd mirror-laser
```

Install the dependencies:

```sh
npm install
```

## Environment Variables

Update the environment variables:

```sh
cp .env .env.local
```

Update the **Secrets** in the repository **Settings**.

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the game in the development mode.

Open [http://localhost:5173](http://localhost:5173) to view it in the browser.

The page will reload if you make edits.

You will also see any errors in the console.

### `npm run build`

Builds the game for production to the `dist` folder.

It correctly bundles in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.

Your game is ready to be deployed!

### `npm run lint`

Runs ESLint across the project.

Use `npm run lint:fix` to apply automatic fixes.

### `npm run lint:tsc`

Checks the TypeScript types without emitting files.

### `npm run bundle`

Builds the game and compresses the contents into a ZIP archive in the `dist` folder.

Your game can be uploaded to your server, [itch.io](https://itch.io/), etc.

## Testing

### Level

Playtest any level by appending `?level=N` to the URL.

Start level 1:

```
http://localhost:5173/?level=1
```

Start level 10:

```
http://localhost:5173/?level=10
```
