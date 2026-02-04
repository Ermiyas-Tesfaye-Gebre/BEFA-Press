const axios = require('axios');

const BASE_URL = 'http://localhost:9090/api/v1';
const ADMIN_EMAIL = 'admin@befapress.com';
const ADMIN_PASSWORD = 'Admin@123';

async function runTest() {
    console.log('--- Starting Verification Test ---');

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

        // 1.5 Get a valid Category
        console.log('1.5 Fetching Categories...');
        const catRes = await axios.get(`${BASE_URL}/categories`); // Public endpoint
        const categories = catRes.data.content || catRes.data;
        if (!categories || categories.length === 0) {
            throw new Error('No categories found. Cannot create news.');
        }
        const categoryId = categories[0].id;
        console.log(`✅ Using Category ID: ${categoryId}`);

        // 2. Create News with PUBLISHED status and RICH CONTENT
        console.log('2. Creating PUBLISHED News with Rich Content...');
        const uniqueTitle = `Enhanced Content Test ${Date.now()}`;
        const newsData = {
            title: uniqueTitle,
            titleAmharic: uniqueTitle + " (Amharic)",
            excerpt: "This is a short excerpt.",
            // Simulating rich text from editor
            content: "<p><b>Breaking News:</b> This is the first paragraph.</p><p>This is the second paragraph with <a href='https://example.com'>link</a>.</p><br><p>Final paragraph.</p>",
            categoryId: categoryId,
            status: "PUBLISHED",
            coverImage: "https://upload.wikimedia.org/wikipedia/commons/4/47/PNG_transparency_demonstration_1.png", // Reliable Wikimedia URL
            isFeatured: false,
            isBreaking: false
        };

        const createRes = await axios.post(`${BASE_URL}/admin/news`, newsData, { headers });
        const newsId = createRes.data.id;
        console.log(`✅ News Created (ID: ${newsId})`);

        // 3. Wait for Async process
        console.log('3. Waiting for share process (2s)...');
        await new Promise(r => setTimeout(r, 2000));

        // 4. Check Queue
        console.log('4. Checking Share Queue...');
        const queueRes = await axios.get(`${BASE_URL}/admin/social/queue`, { 
            headers,
            params: { page: 0, size: 50 } 
        });

        const queueItems = queueRes.data.content;
        const found = queueItems.find(item => item.entityId === newsId && item.entityType === 'NEWS');

        if (found) {
            console.log(`✅ SUCCESS: Found queue item for News #${newsId}`);
            console.log(`   Status: ${found.status}`);
            console.log(`   Platform: ${found.platform}`);
        } else {
            console.error(`❌ FAILURE: No queue item found for News #${newsId}`);
            process.exit(1);
        }

    } catch (error) {
        console.error('❌ Error during test:', error.response ? error.response.data : error.message);
        process.exit(1);
    }
}

runTest();
