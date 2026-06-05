const axios = require('axios');

async function test() {
  try {
    const loginRes = await axios.post("http://localhost:5000/api/auth/login", {
      email: "faculty@gmail.com",
      password: "123"
    });
    
    const token = loginRes.data.token;
    
    const reqRes = await axios.get("http://localhost:5000/api/issues/my-requests", {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log(reqRes.data);
  } catch (e) {
    if (e.response) {
      console.log(e.response.status, e.response.data);
    } else {
      console.log(e.message);
    }
  }
}

test();
