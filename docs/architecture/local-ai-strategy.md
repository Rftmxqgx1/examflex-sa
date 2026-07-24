# Local On-Device AI Strategy

## Goal
Eliminate cloud inference costs by running AI tutoring models directly on the student's device.

## App Framework
- **Flutter (Dart)** — Highly recommended. Excellent performance, native C++ AI library integration via FFI.
- **React Native (JS/TS)** — Viable alternative, larger community.

Either works with MediaPipe for cross-platform AI inference.

## AI Inference Engine
- **MediaPipe (by Google)** — Easiest cross-platform route. Built-in optimized LLM tasks for iOS + Android. Supports Gemma, Llama out of the box.
- **WebLLM** — For PWA / browser-based deployment (WebGPU/WebAssembly)
- **MLX** — Apple devices (Mac, iPhone, iPad)
- **llama.cpp** — Desktop fallback

## Recommended Models
- **Meta Llama 3.2 (1B & 3B)** — Gold standard for mobile. 3B handles tutoring, summarization, Q&A well on modern smartphones.
- Must use **quantized models** (4-bit or 8-bit) to shrink from ~40GB down to ~2GB without losing much intelligence.

## App Size Strategy: "Download on First Launch"

| Step | What happens |
|------|-------------|
| App Store | Base app is tiny (~50MB). Contains UI, logic, and inference engine only. Model NOT bundled. |
| First Launch | App prompts: "To use your AI Tutor offline and for free, download the AI brain (1.8GB). Connect to WiFi to begin." |
| Download | Model downloads from free host (Hugging Face) or CDN to device local storage. **$0 bandwidth cost to you.** |
| Runtime | Inference runs 100% offline on device. Zero per-query API costs. |

## Cost Impact
- Cloud inference (OpenRouter/OpenAI): ~$0.002–0.01 per query → significant at scale
- Local inference: **$0 per query**
- Hosting: Hugging Face / CDN handles model distribution — you pay $0 for bandwidth
- Only cost is one-time ~2GB download per user device

## Migration Path
- Phase 1 (current): Cloud AI via AITutorAgent (Python, LangGraph + OpenRouter) / TS LlmClient fallback
- Phase 2: Add MediaPipe/WebLLM local inference as option + "Download on First Launch" flow
- Phase 3: Default to local, cloud as premium fallback only
