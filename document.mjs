import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const maxBytes = 5 * 1024 * 1024;
const maxText = 60000;
const excerptSize = 6000;

function uploadError(message, status = 422) {
  return Object.assign(new Error(message), { status });
}

export async function readDocument(request, type, signal) {
  if (!['txt', 'md', 'pdf', 'docx'].includes(type)) {
    throw uploadError('Choose a TXT, Markdown, PDF, or DOCX file.', 415);
  }
  if (Number(request.headers['content-length']) > maxBytes) {
    throw uploadError('Choose a file of 5 MB or less.', 413);
  }
  let received = 0;
  const chunks = [];
  for await (const chunk of request) {
    received += chunk.length;
    if (received > maxBytes) throw uploadError('Choose a file of 5 MB or less.', 413);
    chunks.push(chunk);
  }
  const data = Buffer.concat(chunks);
  let text;
  if (type === 'txt' || type === 'md') {
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(data);
      if (text.includes('\u0000')) throw new Error();
    } catch {
      throw uploadError('Save your text file as UTF-8 and upload it again.');
    }
  } else {
    const directory = await mkdtemp(join(tmpdir(), 'recall-document-'));
    try {
      const path = join(directory, 'upload.' + type);
      await writeFile(path, data, { mode: 0o600 });
      const command = type === 'pdf' ? 'pdftotext' : 'python3';
      const args = type === 'pdf' ? ['-enc', 'UTF-8', path, '-'] :
        [fileURLToPath(new URL('./read-docx.py', import.meta.url)), path];
      ({ stdout: text } = await run(command, args, { timeout: 12000, maxBuffer: 750000, signal }));
    } catch (error) {
      if (signal.aborted) throw error;
      if (error.code === 'ENOENT') throw uploadError('Document extraction is unavailable. You can upload a text export instead.', 503);
      throw uploadError('Could not read this document. Try an unlocked file or export the section you need as text.');
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  }
  text = text.replace(/\r\n?/g, '\n').replace(/\f/g, '\n\n').trim();
  if (!text) throw uploadError('No readable text was found. For scanned pages, upload an OCR text export.');
  if (text.length > maxText) throw uploadError('This document has over 60,000 extracted characters. Upload a chapter or a shorter section.');
  const parts = [];
  while (text.length > excerptSize) {
    const midpoint = excerptSize / 2;
    let end = text.lastIndexOf('\n', excerptSize);
    if (end < midpoint) end = text.lastIndexOf(' ', excerptSize);
    if (end < midpoint) end = excerptSize;
    parts.push(text.slice(0, end).trim());
    text = text.slice(end).trimStart();
  }
  if (text) parts.push(text);
  return { parts };
}
