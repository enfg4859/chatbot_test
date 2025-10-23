require('dotenv').config();
import { googleAI } from '@genkit-ai/google-genai';
import { genkit } from 'genkit/beta';
import fs from 'fs';
import { createInterface } from 'node:readline/promises';
const pdf = require('pdf-parse');

const ai = genkit({
  plugins: [googleAI()],
  model: googleAI.model('gemini-2.5-flash'),
});

(async () => {
  try {
    // Step 1: get command line arguments
    const filename = process.argv[2];
    if (!filename) {
      console.error('Please provide a filename as a command line argument.');
      process.exit(1);
    }
    // Step 2: load PDF file
    const dataBuffer = fs.readFileSync(filename);
    const data = await pdf.pdf(dataBuffer);
    const text = data.text;  


    // Step 3: construct prompt
    const prefix =
      process.argv[3] ||
      "Sample prompt: Answer the user's questions about the contents of this PDF file.";
    const prompt = `
        ${prefix}
        Context:
        ${text}`;

    // Step 4: start chat
    const chat = ai.chat({ system: prompt });
    const readline = createInterface(process.stdin, process.stdout);
    console.log("You're chatting with Gemini. Ctrl-C to quit.\n");

    // Step 5: chat loop
    while (true) {
      const userInput = await readline.question('> ');
      const result = await chat.send(userInput);
      console.log(result.text());
    }
  } catch (error) {
    console.error('Error parsing PDF or interacting with Genkit:', error);
  }
})();