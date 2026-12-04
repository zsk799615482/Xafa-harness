# Academy workspace demo for Windows

English | [中文](README.zh.md)

After installation, open “西安美术学院设计艺术学院AI教学教务系统” from the desktop or Start menu. A standalone Electron window connects to the bundled `dsh web` service. The service listens only on the local computer and uses a port assigned by the operating system. Closing the window stops the service. The application stores sessions, sign-in state, and model settings in the current Windows user's data directory.

The installer includes x64 Node.js, Electron, production dependencies, and the workspace frontend. The workspace uses the model service configured in its settings. The application icon uses the full academy logo from `logo/xafa-lockup-light.png`, including the mark and the Chinese and English wordmark. The installer installs for the current user. Remove it through Installed apps in Windows settings.

Demo sign-in uses the public credentials displayed on the page and does not connect to the academy's identity system. Configure a model service in Settings before starting an AI conversation. The demo packaging process does not sign Windows executables.

## Packaging resources

`icon.ts` generates a multi-size ICO with the full academy logo and a PNG for the startup page. `brand-executable.mjs` writes the icon and product name into the Electron executable. `prepare-runtime.mjs` fills in workspace dependencies in the production deployment and replaces local `file:` references with their package versions. `setup.iss` takes the build parameters `Stage`, `Runtime`, `Delivery`, and `Version`. Inno Setup 6.5 or later builds the installer. `Stage` contains the branded executable, Electron files, `resources/node.exe`, and the application files in this directory. `Runtime` contains the built CLI, frontend, and production dependencies.
