import axios from 'axios';

const test = async () => {
    try {
        const tokenResp = await axios.post('http://localhost:8000/auth/login', new URLSearchParams({
            username: 'DuyManh', // Maybe I don't know the password
            password: 'password',
            grant_type: 'password'
        }));
        const token = tokenResp.data.access_token;
        const resp = await axios.get('http://localhost:8000/essays/list-by-documents', {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log(JSON.stringify(resp.data, null, 2));
    } catch(e) {
        console.error(e.response ? e.response.data : e.message);
    }
}
test();
