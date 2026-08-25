const axios = require('axios');

const BASE_URL = 'http://localhost:9090/api/v1';
const ADMIN_EMAIL = 'admin@befapress.com';
const ADMIN_PASSWORD = 'Admin@123';

async function runTest() {
    console.log('--- Starting Opinion ID Verification Test ---');

    try {
        // 1. Login
        console.log('1. Logging in...');
        const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
            email: ADMIN_EMAIL,
            password: ADMIN_PASSWORD
        });
        const token = loginRes.data.accessToken;
        const headers = { Authorization: `Bearer ${token}` };
        console.log('✅ Login Successful');

        // 2. Create Opinion (Draft)
        console.log('2. Creating Opinion (Draft)...');
        const uniqueTitle = `Opinion ID Test ${Date.now()}`;
        const opinionData = {
            title: uniqueTitle,
            excerpt: "Excerpt for ID testing.",
            content: "<p>Content for <b>ID testing</b>.</p>",
            coverImage: "https://example.com/image.png",
            status: "DRAFT" // Intellectual/Admin creates as Draft/Pending usually
        };

        // Note: Admin might be able to create via /intellectual/opinions if they have the role, 
        // OR we might need to use a specific endpoint. 
        // OpinionService authentication usually relies on User context.
        // Let's try /intellectual/opinions endpoint.
        const createRes = await axios.post(`${BASE_URL}/intellectual/opinions`, opinionData, { headers });
        const opinionId = createRes.data.id;
        console.log(`✅ Opinion Created (ID: ${opinionId})`);

        // 3. Approve Opinion (as Admin)
        console.log(`3. Approving Opinion #${opinionId}...`);
        await axios.post(`${BASE_URL}/admin/opinions/${opinionId}/approve`, {}, { headers });
        console.log('✅ Opinion Approved (PUBLISHED)');

        // 4. Verify Fetch by ID (Public Endpoint)
        console.log(`4. Verifying Public Fetch by ID: ${opinionId}...`);
        const idRes = await axios.get(`${BASE_URL}/opinions/${opinionId}`);
        
        if (idRes.data && idRes.data.id === opinionId) {
            console.log(`✅ SUCCESS: Fetched Opinion #${opinionId} by ID.`);
            console.log(`   Title: ${idRes.data.title}`);
        } else {
            throw new Error(`Fetched data ID ${idRes.data?.id} does not match expected ${opinionId}`);
        }
        
    } catch (error) {
        console.error('❌ Error during test:', error.response ? JSON.stringify(error.response.data, null, 2) : error.message);
        console.error('Status:', error.response ? error.response.status : 'N/A');
        process.exit(1);
    }
}

runTest();
