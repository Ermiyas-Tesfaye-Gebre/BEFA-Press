// Simple test script to call the chat API
const email = "intellectual@befapress.com";
const password = "Writer@123";

async function test() {
  try {
    // Login
    const loginRes = await fetch("http://localhost:9090/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const loginData = await loginRes.json();
    console.log("Login response:", loginData);
    
    const token = loginData.accessToken || loginData.token;
    if (!token) {
      console.error("No token received!");
      return;
    }
    
    // Get chat rooms
    const chatRes = await fetch("http://localhost:9090/api/v1/chat/rooms", {
      method: "GET",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      }
    });
    
    console.log("Chat rooms status:", chatRes.status);
    const chatData = await chatRes.text();
    console.log("Chat rooms response:", chatData);
  } catch (err) {
    console.error("Error:", err);
  }
}

test();
