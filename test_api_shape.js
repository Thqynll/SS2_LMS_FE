import axios from 'axios';

const api = axios.create({ baseURL: 'http://139.59.99.212:8000' });

async function test() {
  try {
    const loginData = new URLSearchParams();
    loginData.append('username', 'testuser');
    loginData.append('password', 'password');
    const loginRes = await api.post('/auth/login', loginData);
    const token = loginRes.data.access_token;
    console.log('Logged in, got token');
    
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    
    const docRes = await api.get('/documents/');
    const firstDocId = docRes.data?.documents?.[0]?.document_id || 1;
    console.log(`Using document ID: ${firstDocId}`);

    const qRes = await api.get('/quizzes/?page=1&page_size=10');
    console.log('\nGET /quizzes/ format:');
    console.log(JSON.stringify(qRes.data).substring(0, 500));

    const genRes = await api.get(`/documents/${firstDocId}/generated_content`);
    console.log('\nGET generated_content format:');
    console.log(JSON.stringify(genRes.data).substring(0, 500));
    
    const histRes = await api.get(`/documents/${firstDocId}/history-pro`);
    console.log('\nGET history-pro format:');
    console.log(JSON.stringify(histRes.data).substring(0, 500));

  } catch(e) {
    if (e.response) {
      console.log('API Error:', e.response.status, e.response.data);
    } else {
      console.log('Error:', e.message);
    }
  }
}
test();
