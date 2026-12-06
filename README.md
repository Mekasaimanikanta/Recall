# Recall

An AI tutor that teaches topics and uploaded documents in English and Telugu using the Feynman technique, with visual examples, teach-back feedback, and spaced review. Reviews are stored in the learner’s browser.

## Live demo

**[Try Recall live](https://recall-tutor-uyg6.onrender.com/)** · Open to everyone, with no account or sign-in required.

- **English tenses in Telugu** opens a built-in lesson comparing 12 common tense forms.
- **Why does ice float?** generates a custom lesson with Groq.
- **Explain why the sky is blue in Telugu** generates a custom lesson in Telugu.

## How Recall works

1. Enter a topic or upload a document, then choose the lesson level and language.
2. Learn through a plain-language explanation, visual guide, and examples.
3. Select **Teach it back** and explain the idea from memory. Use the tutor's feedback to revise.
4. Apply the idea to a new question, then schedule a review in **My lessons**.

## Run locally

Install Node.js 22 or newer. Clone the repository, then start the server:

```sh
git clone https://github.com/Mekasaimanikanta/Recall.git
cd Recall
node server.mjs
```

Open [http://localhost:3000](http://localhost:3000). Sample lessons are available immediately.

For custom topics, document lessons, and AI feedback, set one of these server environment variables before starting:

| Variable | Purpose |
| --- | --- |
| `GROQ_API_KEY` | Enables Groq, the provider used by the live demo. |
| `GROQ_MODEL` | Optional Groq model with strict structured outputs. Defaults to `openai/gpt-oss-20b`. |
| `OPENAI_API_KEY` | Uses OpenAI when a Groq key is absent. |
| `OPENAI_MODEL` | Optional OpenAI model. Defaults to `gpt-4.1-mini`. |
| `PORT` | Optional server port. Defaults to `3000` locally. |

Custom lessons send the topic, lesson settings and selected source text to the configured AI provider.

## Run with a local model

Install `node-llama-cpp` and download an instruction-tuned GGUF model, such as Qwen3-4B-Instruct-2507 Q4_K_M. Set `RECALL_MODEL_PATH` to the GGUF file when starting the app. Set `RECALL_ENGINE_PATH` to the package’s `dist/index.js` if the package lives outside the app. Recall selects the first configured provider in this order: Groq, OpenAI, then the local model. Local generation processes one custom topic at a time and can take a few minutes on CPU.

For the local model option, run `npm install` and download the [Qwen3-4B-Instruct-2507 Q4_K_M model file](https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF/resolve/main/Qwen3-4B-Instruct-2507-Q4_K_M.gguf) (about 2.5 GB). Download the model weights separately and install dependencies locally.

## Document lessons and visuals

Upload one UTF-8 TXT/Markdown, text-based PDF, or DOCX document per lesson. Uploads are limited to 5 MB and 60,000 extracted characters. Larger excerpts within that limit are split into selectable parts of up to 6,000 characters. The selected excerpt is sent to the configured lesson provider. PDF extraction needs the `pdftotext` command from Poppler. DOCX extraction needs Python 3. Scanned PDFs need OCR before upload.

New AI lessons include short teaching sections and a visual guide. The built-in English tenses lesson has a timeline and a comparison table for 12 common forms.

## Telugu lessons

Choose **తెలుగు (Telugu)** under **Lesson language**, or keep **Auto** and enter a request such as “Explain tenses in Telugu.” Auto also recognizes Telugu script in a topic or source. The tutor keeps English examples and code when those are the material being taught.

## Deploy on Render

1. Click [Deploy to Render](https://render.com/deploy?repo=https%3A%2F%2Fgithub.com%2FMekasaimanikanta%2FRecall) and sign in. Render reads `render.yaml` from this repository.
2. Create a key in the [Groq Console](https://console.groq.com/keys) and enter it as `GROQ_API_KEY` in Render. The Node server runs on Render and calls Groq for custom lessons and AI feedback. If you already created the Render service, add `GROQ_API_KEY` under **Environment** and redeploy.
3. Apply the Blueprint. When the service is live, open its URL to start a lesson.

The Docker image includes Python 3 and Poppler for DOCX and PDF extraction.
