const API = "https://fix-near-project.vercel.app/api";

function notice(id, message, isError=false) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = message;
  el.classList.remove("hidden");
  if (isError) { el.style.background="#fff1f2"; el.style.color="#be123c"; }
}
function queryParam(name) { return new URLSearchParams(location.search).get(name) || ""; }

// --- 1. SEARCH FORM (Home Page) ---
const searchForm = document.getElementById("searchForm");
if (searchForm) searchForm.addEventListener("submit", e => {
  e.preventDefault();
  const service = document.getElementById("serviceType").value;
  const city = document.getElementById("cityName").value.trim();
  if (!city || !["Layyah", "Karor"].includes(city)) { alert("Please select Layyah or Karor Lal Esan."); return; }
  location.href = `results.html?city=${encodeURIComponent(city)}&service=${encodeURIComponent(service)}`;
});

// --- 2. REGISTER FORM ---
const registerForm = document.getElementById("registerForm");
if (registerForm) registerForm.addEventListener("submit", async e => {
  e.preventDefault();
  try {
    const response = await fetch(`${API}/users/register`, {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        name:document.getElementById("registerName").value.trim(),
        email:document.getElementById("registerEmail").value.trim(),
        password:document.getElementById("registerPassword").value
      })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Registration failed.");
    notice("registerNotice", "Account created. You can now login.");
    registerForm.reset();
  } catch(err) { notice("registerNotice", err.message + " Make sure the backend and MongoDB are running.", true); }
});

// --- 3. LOGIN FORM ---
const loginForm = document.getElementById("loginForm");
if (loginForm) loginForm.addEventListener("submit", async e => {
  e.preventDefault();
  try {
    const response = await fetch(`${API}/users/login`, {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        email:document.getElementById("loginEmail").value.trim(),
        password:document.getElementById("loginPassword").value
      })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Login failed.");
    localStorage.setItem("fixnearToken", data.token);
    localStorage.setItem("fixnearUser", JSON.stringify({name: data.name, email: data.email}));
    notice("loginNotice", `Welcome, ${data.name}! Login successful.`);
  } catch(err) { notice("loginNotice", err.message + " Make sure the backend and MongoDB are running.", true); }
});

// --- 4. SEARCH RESULTS (Results Page) ---
const results = document.getElementById("providerResults");
if (results) (async () => {
  const city = queryParam("city"), service = queryParam("service");
  document.getElementById("searchSummary").textContent = `${service || "All services"} in ${city}`;
  try {
    let response = await fetch(`${API}/providers?city=${encodeURIComponent(city)}&service=${encodeURIComponent(service)}`);
    if (!response.ok) throw new Error("API unavailable");
    let providers = await response.json();
    if (!providers.length) {
      results.innerHTML = '<div class="empty-state">No providers found in this city for the selected service. Try another city or service.</div>';
      return;
    }
    results.innerHTML = providers.map(p => `<article class="card provider-card"><div class="service-icon">🛠</div><h3>${escapeHtml(p.name)}</h3><div class="provider-meta">${escapeHtml(p.service)} · ${escapeHtml(p.city)}</div><div class="rating">★ ${p.rating || "New"} <span class="provider-meta">· ${escapeHtml(p.experience || "Experienced")}</span></div><p>${escapeHtml(p.description || "Local repair professional.")}</p><p><b>Phone:</b> ${escapeHtml(p.phone || "Not provided")}</p><a class="btn btn-orange" href="provider.html?id=${p._id}&name=${encodeURIComponent(p.name)}&service=${encodeURIComponent(p.service)}&city=${encodeURIComponent(p.city)}">Book This Technician</a></article>`).join("");
  } catch(e) { results.innerHTML = '<div class="empty-state">Could not connect to FixNear server. Start the backend and try again.</div>'; }
})();

// --- 5. BOOKING FORM (Provider Page) ---
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
const bookingForm = document.getElementById("bookingForm");
if (bookingForm) {
  const id=queryParam("id"), name=queryParam("name"), service=queryParam("service"), city=queryParam("city");
  document.getElementById("providerId").value=id;
  document.getElementById("providerTitle").textContent=`Book ${name || "Technician"}`;
  document.getElementById("providerInfo").textContent=`${service} · ${city}`;
  document.getElementById("bookingService").value=service;
  document.getElementById("bookingCity").value=city;
  bookingForm.addEventListener("submit", async e => {
    e.preventDefault();
    try {
      const response=await fetch(`${API}/bookings`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
        customerName:document.getElementById("customerName").value.trim(),
        customerEmail:document.getElementById("customerEmail").value.trim(),
        providerId:id,service,city,details:document.getElementById("bookingDetails").value.trim()
      })});
      const data=await response.json();
      if(!response.ok) throw new Error(data.message || "Booking failed.");
      notice("bookingNotice","Your booking request has been submitted.");
      bookingForm.reset();
    } catch(err) { notice("bookingNotice",err.message+" Make sure the backend and MongoDB are running.",true); }
  });
}

// --- 6. CONTACT FORM ---
const contactForm=document.getElementById("contactForm");
if(contactForm) contactForm.addEventListener("submit",e=>{e.preventDefault();notice("contactNotice","Thank you! Your message has been received. This demo form is not connected to email.");contactForm.reset();});
