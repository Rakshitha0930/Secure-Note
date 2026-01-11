const axios = require('axios');

const API_URL = 'http://localhost:5000/api/auth';

async function testLoginHistory() {
    try {
        // 1. Register/Login a test user
        const email = `test_history_${Date.now()}@example.com`;
        const password = 'password123';

        console.log('1. Registering new user:', email);
        let response = await axios.post(`${API_URL}/register`, {
            name: 'History Tester',
            email,
            password
        });
        let token = response.data.token;
        console.log('   Registered. Token obtained.');

        // 2. Perform a fresh login (this should trigger history creation)
        console.log('2. Logging out (conceptually) and logging in again...');
        response = await axios.post(`${API_URL}/login`, {
            email,
            password
        });
        token = response.data.token;
        console.log('   Logged in. Token refreshed.');

        // 3. Check History
        console.log('3. Fetching Login History...');
        response = await axios.get(`${API_URL}/history`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const history = response.data;
        console.log('   History records found:', history.length);
        if (history.length > 0) {
            console.log('   Latest record:', history[0]);
            console.log('SUCCESS: Login history is being tracked.');
        } else {
            console.log('FAILURE: No history records found after login.');
        }

    } catch (error) {
        console.error('ERROR:', error.response ? error.response.data : error.message);
    }
}

testLoginHistory();
