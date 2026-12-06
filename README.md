# Recall

An AI tutor that teaches topics and uploaded documents in English and Telugu using the Feynman technique, with visual examples, teach-back feedback, and spaced review. Reviews are stored in the learner’s browser.

Run with Node.js 22 or later using `node server.mjs`. Sample lessons are available immediately. Set the server environment variable `OPENAI_API_KEY` to enable arbitrary topics and source-based lessons. `OPENAI_MODEL` optionally overrides the default `gpt-4.1-mini` model. Custom lessons send the topic, chosen level, and any pasted excerpt to the configured AI provider.

The server listens on port 3000 by default. Set `PORT` to override it.

## Run with a local model

Install `node-llama-cpp` and download an instruction-tuned GGUF model, such as Qwen3-4B-Instruct-2507 Q4_K_M. Set `RECALL_MODEL_PATH` to the GGUF file when starting the app. Set `RECALL_ENGINE_PATH` to the package’s `dist/index.js` if the package lives outside the app. When both providers are configured, the server uses OpenAI. Local generation processes one custom topic at a time and can take several seconds on CPU.

For the local model option, run `npm install` and download the [Qwen3-4B-Instruct-2507 Q4_K_M model file](https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF/resolve/main/Qwen3-4B-Instruct-2507-Q4_K_M.gguf) (about 2.5 GB). Download the model weights separately and install dependencies locally.

## Document lessons and visuals

Upload one UTF-8 TXT/Markdown, text-based PDF, or DOCX document per lesson. Uploads are limited to 5 MB and 60,000 extracted characters. Larger excerpts within that limit are split into selectable parts of up to 6,000 characters. The selected excerpt is sent to the configured lesson provider. PDF extraction needs the `pdftotext` command from Poppler. DOCX extraction needs Python 3. Scanned PDFs need OCR before upload.

New AI lessons include short teaching sections and a visual guide. The built-in English tenses lesson has a timeline and a comparison table for 12 common forms.
## Telugu lessons

Choose **తెలుగు (Telugu)** under **Lesson language**, or keep **Auto** and enter a request such as “Explain tenses in Telugu.” Auto also recognizes Telugu script in a topic or source. The tutor keeps English examples and code when those are the material being taught.

## Deploy on Render

1. Click [Deploy to Render](https://render.com/deploy?repo=https%3A%2F%2Fgithub.com%2FMekasaimanikanta%2FRecall) and sign in. Render reads `render.yaml` from this repository.
2. Provide your OpenAI API key as `OPENAI_API_KEY` in Render. This enables custom lessons and AI feedback. The free web service runs the Node server and document tools, while OpenAI handles model inference.
3. Apply the Blueprint. When the service is live, open its URL. Sign in with username `recall` and the `RECALL_ACCESS_PASSWORD` value shown in the service's **Environment** tab. Render generates it automatically.

The access password protects API usage in the deployed demo. Keep it private and use HTTPS. The Docker image includes Python 3 and Poppler for DOCX and PDF extraction.
