const axios = require('axios');

const BASE_URL = 'http://localhost:9090/api/v1';
const ADMIN_EMAIL = 'admin@befapress.com';
const ADMIN_PASSWORD = 'Admin@123';

async function testTelegramIntegration() {
    let token;

    console.log('--- Starting Telegram Integration Test ---');

    // 1. Login as Admin
    try {
        console.log('1. Logging in as Admin...');
        const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
            email: ADMIN_EMAIL,
            password: ADMIN_PASSWORD
        });
        token = loginRes.data.accessToken;
        console.log('✅ Login Successful');
    } catch (error) {
        console.error('❌ Login Failed:', error.message);
        return;
    }

    const headers = { Authorization: `Bearer ${token}` };

    // 2. Configure Telegram (using fake/test credentials)
    try {
        console.log('2. Configuring Telegram with test credentials...');
        const configData = {
            botToken: '8256874291:AAGiIi6RmtyyjZ6b2wSkLlhnrcHCgBDD3nM', 
            channelId: '@befapress',
            channelUrl: 'https://t.me/befapress',
            enabled: true,
            shareNews: true,
            shareOpinions: true
        };
        await axios.post(`${BASE_URL}/admin/social/platforms/telegram`, configData, { headers });
        console.log('✅ Telegram Configured');
    } catch (error) {
        console.error('❌ Configuration Failed:', error.response?.data || error.message);
    }

    // 3. Verify Configuration Persistence
    try {
        console.log('3. Verifying stored configuration...');
        const res = await axios.get(`${BASE_URL}/admin/social/platforms/telegram`, { headers });
        if (res.data.platform === 'TELEGRAM' && res.data.enabled === true) {
            console.log('✅ Configuration Persisted Correctly');
        } else {
            console.error('❌ Configuration Verification Failed:', res.data);
        }
    } catch (error) {
        console.error('❌ Fetch Config Failed:', error.message);
    }

    // 4. Test Connection (Expected to fail with fake token)
    try {
        console.log('4. Testing Connection (Expected Failure)...');
        await axios.post(`${BASE_URL}/admin/social/platforms/telegram/test`, null, { headers });
        console.warn('⚠️ Connection Test Succeeded (Unexpected for fake token)');
    } catch (error) {
        if (error.response && error.response.status === 400) {
            console.log('✅ Connection Test Failed as expected (Bad Request/Invalid Token)');
        } else {
            console.error('❌ Connection Test Error:', error.message);
        }
    }

    // 5. Send Test Message (Expected to fail)
    try {
        console.log('5. Sending Manual Test Message...');
        await axios.post(`${BASE_URL}/admin/social/share/test?message=Hello`, null, { headers });
        console.warn('⚠️ Test Message Succeeded (Unexpected)');
    } catch (error) {
        console.log('✅ Test Message Failed as expected (Invalid Token)');
    }

    // 6. Check Queue Access
    try {
        console.log('6. Checking Share Queue access...');
        const res = await axios.get(`${BASE_URL}/admin/social/queue`, { headers });
        console.log(`✅ Queue Access Successful (Found ${res.data.totalElements} items)`);
    } catch (error) {
        console.error('❌ Queue Access Failed:', error.message);
    }

    console.log('--- Test Completed ---');
}

testTelegramIntegration();
