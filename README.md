<p align="center">
  <img src="public/logo192.png" alt="Mirror Laser">
</p>

# Mirror Laser

[![release](https://img.shields.io/github/v/release/remarkablegames/mirror-laser)](https://github.com/remarkablegames/mirror-laser/releases)
[![build](https://github.com/remarkablegames/mirror-laser/actions/workflows/build.yml/badge.svg)](https://github.com/remarkablegames/mirror-laser/actions/workflows/build.yml)

💡 **Mirror Laser** is a puzzle game where you guide the laser to its target by rotating mirrors.

Play in your browser:

- [remarkablegames](https://remarkablegames.org/mirror-laser/)

Or download for desktop:

- [Windows](https://github.com/remarkablegames/mirror-laser/releases/latest/download/windows.zip)
- [macOS](https://github.com/remarkablegames/mirror-laser/releases/latest/download/macos.zip)
- [Linux](https://github.com/remarkablegames/mirror-laser/releases/latest/download/linux.zip)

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

Update the files:

- [ ] `README.md`
- [ ] `index.html`
- [ ] `package.json`
- [ ] `public/*.png`
- [ ] `public/favicon.svg`
- [ ] `public/manifest.webmanifest`
- [ ] `src/main.ts`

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

### `npm run bundle`

Builds the game and compresses the contents into a ZIP archive in the `dist` folder.

Your game can be uploaded to your server, [itch.io](https://itch.io/), etc.

## License

[MIT](LICENSE)
