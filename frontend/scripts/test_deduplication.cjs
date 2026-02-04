const axios = require('axios');

// Mock Data
const BACKEND_URL = 'http://localhost:9090/api/v1/auth/register';
const descriptorVector = Array.from({length: 128}, () => Math.random()); // Random 128-float face signature

// Function to generate random user
const generateUser = (prefix) => ({
    fullName: `${prefix} User`,
    email: `${prefix.toLowerCase()}_${Date.now()}@example.com`,
    password: 'password123',
    confirmPassword: 'password123', // Frontend usually sends this, but backend DTO doesn't strictly need it if validation is in service? backend DTO validation might not need it but let's check RegisterRequest. Backend DTO usually only takes password. Frontend checks confirm.
    // Wait, backend RegisterRequest has password only.
    role: 'INTELLECTUAL',
    phoneNumber: '+1234567890',
    otpMethod: 'EMAIL',
    faceImage: 'http://example.com/fake_face.jpg',
    faceDescriptor: JSON.stringify(descriptorVector) // SAME descriptor for both!
});

// Test Execution
const runTest = async () => {
    console.log("Starting Face Deduplication Test...");

    // 1. Register User A
    const userA = generateUser('Original');
    console.log(`\nAttempting to register User A (${userA.email})...`);
    
    try {
        await axios.post(BACKEND_URL, userA);
        console.log("✅ User A Registered Successfully!");
    } catch (error) {
        console.error("❌ User A Registration Failed:", error.response ? error.response.data : error.message);
        return; // Stop if A fails
    }

    // 2. Register User B (Duplicate Face)
    const userB = generateUser('Duplicate');
    console.log(`\nAttempting to register User B (${userB.email}) with SAME face descriptor...`);
    
    try {
        await axios.post(BACKEND_URL, userB);
        console.error("❌ FAILURE: User B was registered but should have been blocked!");
    } catch (error) {
        if (error.response && error.response.status === 400) {
            console.log("✅ SUCCESS: User B Registration Blocked as expected!");
            console.log("Server Message:", error.response.data.message);
            if (error.response.data.message && error.response.data.message.includes("Duplicate identity")) {
                 console.log("✅ Confirmed: Error message matches duplicate identity check.");
            } else {
                 console.warn("⚠️ Warning: Blocked with unexpected message.");
            }
        } else {
            console.error("❌ Unexpected Error:", error.response ? error.response.data : error.message);
        }
    }
};

runTest();
