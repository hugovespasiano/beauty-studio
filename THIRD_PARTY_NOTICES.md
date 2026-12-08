# Third-Party Notices & Open-Source Attributions

Beauty Studio Pro includes open-source software components and local machine-learning models whose licenses permit commercial distribution under their respective terms:

## Core Libraries (`package.json`)
| Package | License | Purpose |
| :--- | :--- | :--- |
| `react` / `react-dom` | MIT | UI rendering |
| `@capacitor/core` / `@capacitor/android` / `@capacitor/cli` | MIT | Native Android/iOS bridge |
| `@mediapipe/tasks-vision` | Apache-2.0 | On-device computer vision runtime (WASM/WebGL) |
| `lucide-react` | ISC | Vector UI icons |
| `tailwindcss` / `@tailwindcss/vite` | MIT | Styling system |
| `typescript` | Apache-2.0 | Type checking & compilation |
| `vite` / `@vitejs/plugin-react` | MIT | Frontend bundler |

## On-Device AI Models (`public/mediapipe/models/`)
| File | Source | License |
| :--- | :--- | :--- |
| `face_landmarker.task` | Google AI Edge / MediaPipe | Apache-2.0 |
| `selfie_segmenter.tflite` | Google AI Edge / MediaPipe | Apache-2.0 |
| `hair_segmenter.tflite` | Google AI Edge / MediaPipe | Apache-2.0 |

*Note: All models and WASM runtimes execute 100% locally on the user's device. No non-commercial (NC) or copyleft (GPL) models or libraries are bundled in the distributed application.*
