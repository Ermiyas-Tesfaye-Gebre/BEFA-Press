const axios = require('axios');

const API_URL = 'http://localhost:8080/api/v1';

async function verifyOpinionId() {
    try {
        console.log('--- Verifying Opinion Fetch by ID ---');
        
        // 1. Login to get token (need admin or intellectual to create/view drafts, but valid for public too)
        // Using same creds as verify_fix.js if available, or just public endpoints?
        // Public endpoints don't need auth for GET /opinions/:id if published.
        
        // Let's try to fetch a known opinion or list them first.
        console.log('1. Listing Opinions...');
        const listRes = await axios.get(`${API_URL}/opinions`);
        const opinions = listRes.data.content;
        
        if (opinions.length === 0) {
            console.log('⚠ No public opinions found to test.');
            return;
        }
        
        const targetOpinion = opinions[0];
        console.log(`✅ Found opinion: (ID: ${targetOpinion.id}, Slug: ${targetOpinion.slug})`);
        
        // 2. Fetch by ID
        console.log(`2. Fetching by ID: ${targetOpinion.id}...`);
        const idRes = await axios.get(`${API_URL}/opinions/${targetOpinion.id}`);
        
        if (idRes.data && idRes.data.id === targetOpinion.id) {
            console.log('✅ Successfully fetched by ID!');
            console.log('Title:', idRes.data.title);
        } else {
            console.error('❌ Failed to matches ID.');
        }

        // 3. Fetch by Slug (control)
        if (targetOpinion.slug) {
            console.log(`3. Fetching by Slug: ${targetOpinion.slug}...`);
            const slugRes = await axios.get(`${API_URL}/opinions/slug/${targetOpinion.slug}`);
             if (slugRes.data && slugRes.data.id === targetOpinion.id) {
                console.log('✅ Successfully fetched by Slug!');
            } else {
                console.error('❌ Failed to matches Slug.');
            }
        }

    } catch (error) {
        console.error('❌ Error:', error.response ? error.response.data : error.message);
    }
}

verifyOpinionId();
