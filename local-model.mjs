import { pathToFileURL } from 'node:url';

export async function loadLocalModel() {
  const entry = process.env.RECALL_ENGINE_PATH;
  const { getLlama, LlamaChatSession } = await import(entry ? pathToFileURL(entry).href : 'node-llama-cpp');
  const llama = await getLlama({ gpu: false, logLevel: 'error', build: 'never' });
  const model = await llama.loadModel({ modelPath: process.env.RECALL_MODEL_PATH });
  const context = await model.createContext({ contextSize: 8192, threads: 3 });
  const grammars = new Map();
  const sequence = context.getSequence();
  let tail = Promise.resolve();
  let pending = 0;

  return async (systemPrompt, input, schema, signal, onProgress, onPreview) => {
    if (pending >= 3) {
      const error = new Error('The tutor has several requests waiting. Try again shortly or open a sample.');
      error.status = 503;
      throw error;
    }
    if (pending) onProgress?.('queued');
    pending += 1;
    const previous = tail;
    let release;
    tail = new Promise(resolve => { release = resolve; });
    await previous;
    try {
      signal?.throwIfAborted();
      onProgress?.('generating');
      if (!grammars.has(schema)) grammars.set(schema, await llama.createGrammarForJsonSchema(schema));
      const grammar = grammars.get(schema);
      const session = new LlamaChatSession({ contextSequence: sequence, systemPrompt, autoDisposeSequence: false });
      try {
        let opening = '';
        let previewSent = false;
        const result = await session.prompt(input, {
          onTextChunk: onPreview ? chunk => {
            if (previewSent || opening.length > 2400 || signal?.aborted) return;
            opening += chunk;
            const match = /^\s*\{\s*"title"\s*:\s*("(?:\\.|[^"\\])*")\s*,\s*"explanation"\s*:\s*("(?:\\.|[^"\\])*")/u.exec(opening);
            if (match) {
              previewSent = true;
              onPreview({ title: JSON.parse(match[1]), explanation: JSON.parse(match[2]) });
            }
          } : undefined,
          grammar, maxTokens: schema.properties.sections ? 1700 : 450, temperature: 0.2, signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(schema.properties.sections ? 200000 : 90000)]) : AbortSignal.timeout(schema.properties.sections ? 200000 : 90000)
        });
        return grammar.parse(result);
      } finally {
        session.dispose();
        await sequence.clearHistory();
      }
    } finally {
      pending -= 1;
      release();
    }
  };
}
