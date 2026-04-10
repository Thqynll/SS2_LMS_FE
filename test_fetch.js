import fs from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const url = 'http://127.0.0.1:8000/quizzes/?page=1&page_size=100';
const headers = {};

const loginUrl = 'http://127.0.0.1:8000/auth/login';

async function test() {
  try {
     const req = await fetch(url, { headers });
     const json = await req.json();
     console.log('Quizzes Response:');
     console.log(JSON.stringify(json, null, 2).substring(0, 1000));
  } catch (e) {
     console.log('Error quizzes:', e.message);
  }

  try {
     const req2 = await fetch('http://127.0.0.1:8000/documents/1/generated_content', { headers });
     const json2 = await req2.json();
     console.log('\nGenerated Content Response:');
     console.log(JSON.stringify(json2, null, 2).substring(0, 1000));
  } catch(e) {
     console.log('Error generated_content:', e.message);
  }

  try {
     const req3 = await fetch('http://127.0.0.1:8000/documents/1/history-pro', { headers });
     const json3 = await req3.json();
     console.log('\nHistory Response:');
     console.log(JSON.stringify(json3, null, 2).substring(0, 1000));
  } catch(e) {
     console.log('Error history:', e.message);
  }
}

test();
