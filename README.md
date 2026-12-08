<p align="center">
  <img src="public/logo192.png" alt="Mirror Laser">
</p>

# Mirror Laser

[![release](https://img.shields.io/github/v/release/remarkablegames/mirror-laser)](https://github.com/remarkablegames/mirror-laser/releases)
[![build](https://github.com/remarkablegames/mirror-laser/actions/workflows/build.yml/badge.svg)](https://github.com/remarkablegames/mirror-laser/actions/workflows/build.yml)

💡 **Mirror Laser** is a grid-based puzzle game where you rotate mirrors and splitters to guide a laser beam into every target on the board.

Play in your browser:

- [remarkablegames](https://remarkablegames.org/mirror-laser/)

Or download for desktop:

- [Windows](https://github.com/remarkablegames/mirror-laser/releases/latest/download/windows.zip)
- [macOS](https://github.com/remarkablegames/mirror-laser/releases/latest/download/macos.zip)
- [Linux](https://github.com/remarkablegames/mirror-laser/releases/latest/download/linux.zip)

## How to Play

Each board has one emitter and one or more cores. Charge every core at the same time to finish the level.

- **Cyan mirrors** rotate 90° when clicked or tapped.
- **Purple splitters** let the beam continue straight through and also send a reflected copy out the side.
- **Gold mirrors** are fixed and cannot be rotated.
- **Walls** block the beam. Cores absorb it.
- The beam can branch, so a single splitter can charge multiple cores at once.
- Your current level, unlocked levels, and best move counts are saved in `localStorage`.

There are 10 levels. Solving a level unlocks the next route.

## Controls

| Input                            | Action                                        |
| -------------------------------- | --------------------------------------------- |
| Click / tap a mirror or splitter | Rotate it 90°                                 |
| `R` or **Reset**                 | Reset the current level                       |
| `L` or **Levels**                | Open or close level select                    |
| `N` or **Next Level**            | Advance from the win screen                   |
| `Esc`                            | Close level select                            |
| **Replay**                       | Restart the current level from the win screen |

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
