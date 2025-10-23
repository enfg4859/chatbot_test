require('dotenv').config();
import { googleAI } from '@genkit-ai/google-genai';
import { genkit } from 'genkit/beta'; // chat is a beta feature
import { PDFParse } from 'pdf-parse';
import fs from 'fs';
import { createInterface } from 'node:readline/promises';

const ai = genkit({
  plugins: [googleAI({})],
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
    let dataBuffer = fs.readFileSync(filename);
    const parser = new PDFParse({ data: dataBuffer });
    const json = await parser.getText();
    const text = JSON.stringify(json);
    await parser.destroy();
    
    // Step 3: construct prompt
    const prefix = process.argv[3] || "Sample prompt: Answer the user's questions about the contents of this PDF file.";
    const prompt = `
        ${prefix}
        Context:
        ${text}
        `;

    // Step 4: start chat
    const chat = ai.chat({ system: prompt });
    const readline = createInterface(process.stdin, process.stdout);
    console.log("You're chatting with Gemini. Ctrl-C to quit.\n");

    // Step 5: chat loop
    while (true) {
        const userInput = await readline.question('> ');
        const { text } = await chat.send(userInput);
        console.log(text);
    }

  } catch (error) {
    console.error('Error parsing PDF or interacting with Genkit:', error);
  }
})(); // <-- don't forget the trailing parentheses to call the function!