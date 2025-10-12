// ===== Loader animation =====
var loader = document.getElementById("preloader");

window.addEventListener("load", function () {
    loader.style.display = "none";
});

// ===== Sticky header =====
window.addEventListener("scroll", function () {
    var header = document.querySelector("header");
    header.classList.toggle("sticky", window.scrollY > 0);
});

// ===== Elements =====
const searchBox = document.getElementById("searchBox");
const topPlaces = document.getElementById("topPlaces");
const resultsContainer = document.querySelector(".search-results");
const noResults = document.getElementById("noResults");

// Select only wrappers that start with "result-card-"
const allWrappers = Array.from(resultsContainer.querySelectorAll("div[class^='result-card-']"));

// ===== On page load =====
window.onload = function() {
    const params = new URLSearchParams(window.location.search);
    const query = params.get("query");

    if (query) {
        document.getElementById("searchBox").value = query;
        searchResults(); // auto-run search with same query
    } else {
        // default state
        document.getElementById("topPlaces").style.display = "block";
        document.querySelector(".search-results").style.display = "none";
        document.getElementById("noResults").style.display = "none";
    }
};


// ===== Check Enter key =====
function checkEnter(event) {
    if (event.key === "Enter") searchResults();
}

// ===== Search function =====
function searchResults() {
    const query = searchBox.value.toLowerCase().trim();
    let found = false;

    if (query === "") {
        topPlaces.style.display = "block";
        resultsContainer.style.display = "none";
        noResults.style.display = "none";
        return;
    }

    topPlaces.style.display = "none";
    resultsContainer.style.display = "grid";

    allWrappers.forEach(wrapper => {
        const cardText = wrapper.querySelector(".result-card h2").innerText.toLowerCase();
        if (cardText.includes(query)) {
            wrapper.style.display = "flex"; // keeps grid/flex layout
            found = true;
        } else {
            wrapper.style.display = "none";
        }
    });

    noResults.style.display = found ? "none" : "block";
}

// ===== Explore Now filter function =====
function filterPlaces(category) {
    searchBox.value = ""; // clear search
    topPlaces.style.display = "none";
    resultsContainer.style.display = "grid";

    let found = false;
    allWrappers.forEach(wrapper => {
        if (wrapper.classList.contains(`result-card-${category}`)) {
            wrapper.style.display = "flex";
            found = true;
        } else {
            wrapper.style.display = "none";
        }
    });

    noResults.style.display = found ? "none" : "block";

    // auto-scroll to results
    resultsContainer.scrollIntoView({ behavior: "smooth" });
}

// ===== Show all places =====
function showAllPlaces() {
    searchBox.value = "";
    topPlaces.style.display = "block";
    resultsContainer.style.display = "none";
    allWrappers.forEach(wrapper => wrapper.style.display = "flex");
    noResults.style.display = "none";
}

// Search function
function searchResults() {
    const query = searchBox.value.toLowerCase().trim();
    let found = false;

    if (query === "") {
        topPlaces.style.display = "block";
        resultsContainer.style.display = "none";
        noResults.style.display = "none";
        document.getElementById("backBtn").style.display = "none"; // hide back
        return;
    }

    topPlaces.style.display = "none";
    resultsContainer.style.display = "grid";
    document.getElementById("backBtn").style.display = "block"; // show back

    allWrappers.forEach(wrapper => {
        const cardText = wrapper.querySelector(".result-card h2").innerText.toLowerCase();
        if (cardText.includes(query)) {
            wrapper.style.display = "flex";
            found = true;
        } else {
            wrapper.style.display = "none";
        }
    });

    noResults.style.display = found ? "none" : "block";
}

// Explore Now function
function filterPlaces(category) {
    searchBox.value = "";
    topPlaces.style.display = "none";
    resultsContainer.style.display = "grid";
    document.getElementById("backBtn").style.display = "block"; // show back

    let found = false;
    allWrappers.forEach(wrapper => {
        if (wrapper.classList.contains(`result-card-${category}`)) {
            wrapper.style.display = "flex";
            found = true;
        } else {
            wrapper.style.display = "none";
        }
    });

    noResults.style.display = found ? "none" : "block";
}

// Back button behavior
document.getElementById("backBtn").addEventListener("click", function () {
    if (searchBox.value.trim() !== "" || resultsContainer.style.display === "grid") {
        // Reset to Top Places (no search results)
        searchBox.value = "";
        topPlaces.style.display = "block";
        resultsContainer.style.display = "none";
        noResults.style.display = "none";
        document.getElementById("backBtn").style.display = "none"; // hide back
        allWrappers.forEach(wrapper => wrapper.style.display = "flex");
    } else if (history.length > 1) {
        history.back();
    }
});

function openDetails(page) {
    const query = document.getElementById("searchBox").value.trim(); // get current search
    window.location.href = `${page}?query=${encodeURIComponent(query)}`; // redirect with query
}

// Get the audio and button elements. 
const audio = document.getElementById("bgMusic");
const btn = document.getElementById('playMusic'); 
// CRITICAL: Get the icon element
const icon = document.getElementById('musicIcon');

// Define the icons
const ICON_PLAY = 'musical-notes-outline'; // Show this icon when music is OFF/paused
const ICON_PAUSE = 'volume-mute-outline'; // Show this icon when music is ON/playing

// Helper function to set the icon based on the state
const setIcon = (isPlaying) => {
    if (icon) {
        icon.name = isPlaying ? ICON_PAUSE : ICON_PLAY;
    }
};

// Set the audio volume once
audio.volume = 0.4;

// --- A. LOGIC RUNS WHEN ANY PAGE LOADS ---
window.addEventListener("DOMContentLoaded", () => {
    const savedTime = localStorage.getItem("musicTime");
    const musicShouldBePlaying = localStorage.getItem("musicState") === "true"; 

    // 1. Always resume time if saved
    if (savedTime) {
        audio.currentTime = parseFloat(savedTime);
    }
    
    // 2. Check the user's state and attempt to play/pause
    if (musicShouldBePlaying) {
        // Music was ON: Try to play
        audio.play()
            .then(() => {
                // Play successful: show the 'Mute' icon
                setIcon(true);
            })
            .catch(() => {
                // Play failed (browser blocked auto-play). Show the 'Play' icon.
                setIcon(false);
            });
    } else {
        // Music was OFF or state not set: ensure it is paused and show the 'Play' icon
        audio.pause();
        setIcon(false);
    }
});

// --- B. LOGIC RUNS WHEN LEAVING ANY PAGE ---
window.addEventListener("beforeunload", () => {
    localStorage.setItem("musicTime", audio.currentTime);
    localStorage.setItem("musicState", !audio.paused);
});

// --- C. BUTTON TOGGLE LOGIC ---
if (btn) {
    btn.addEventListener('click', () => {
        if (audio.paused) {
            // It is paused, so play it
            audio.play()
                .then(() => {
                    setIcon(true); // Switch to MUTE icon
                    localStorage.setItem("musicState", "true"); 
                })
                .catch((err) => {
                    console.error('Playback failed:', err);
                    alert('Audio playback failed. User interaction is required.');
                });
        } else {
            // It is playing, so pause it
            audio.pause();
            setIcon(false); // Switch to PLAY icon
            localStorage.setItem("musicState", "false"); 
        }
    });
}

// AI AGENT --------------------------------------------------------------------------------------------------

// Wait for the DOM to be fully loaded
document.addEventListener("DOMContentLoaded", () => {
    
    // Check if the Markdown parser is available (assuming it's loaded in explore.html)
    const isMarkedAvailable = typeof marked !== 'undefined';
    if (!isMarkedAvailable) {
        console.warn("Markdown parser 'marked' not found. Please ensure <script src=\"https://cdn.jsdelivr.net/npm/marked@4.2.12/marked.min.js\"></script> is in your HTML.");
    }

    // --- 1. Cache all DOM elements once ---
    const chatIcon = document.getElementById("chat-icon");
    const chatBox = document.getElementById("chat-box");
    const chatClose = document.getElementById("chat-close");
    const chatMessages = document.getElementById("chat-messages");
    const sendBtn = document.getElementById("send-btn");
    const chatInput = document.getElementById("chat-input");

    // --- NEW: Welcome + FAQ section ---
    const welcomePage = document.createElement("div");
    welcomePage.id = "welcome-page";
    welcomePage.innerHTML = `
        <h2><span>WELCOME</span> <br> to our Website!</h2>
        <p>Ask me about Jharkhand's culture, <br> hotels, food, or travel tips.</p>
        <ul class="faqs">
            <li class="faq-item"> Best hotels in Ranchi?</li>
            <li class="faq-item"> Famous foods of Jharkhand?</li>
            <li class="faq-item"> How to reach Ranchi?</li>
            <li class="faq-item"> Cultural festivals of Jharkhand?</li>
            <li class="faq-item"> Plan me a trip of 7 days in Jharkhand</li>
        </ul>
    `;
    chatMessages.appendChild(welcomePage);

    // --- Helper function to create and append messages safely ---
    const addMessage = (sender, messageContent, type) => {
        const msgDiv = document.createElement('div');
        msgDiv.className = type;

        const contentContainer = document.createElement('div');
        contentContainer.style.display = 'inline';
        
        const senderBold = document.createElement('b');
        senderBold.textContent = `${sender}: `;
        contentContainer.appendChild(senderBold);

        if (type === 'ai-msg') {
            contentContainer.innerHTML += messageContent; 
        } else {
            contentContainer.append(messageContent);
        }
        
        msgDiv.appendChild(contentContainer);
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return msgDiv;
    };

    // --- Function to simulate typing effect character-by-character ---
    const typeMessage = (targetDiv, rawText, speed = 15) => {
        return new Promise(resolve => {
            const senderHtml = '<b>Nikhil: </b>';
            targetDiv.innerHTML = senderHtml;

            let charIndex = 0;
            const contentSpan = document.createElement('span');
            contentSpan.style.whiteSpace = 'pre-wrap';
            const cursorSpan = document.createElement('span');
            cursorSpan.textContent = '|';
            
            targetDiv.appendChild(contentSpan);
            targetDiv.appendChild(cursorSpan);
            
            const interval = setInterval(() => {
                if (charIndex < rawText.length) {
                    const char = rawText[charIndex];
                    const controlChars = ['*', '_', '#', '`', '[', ']', '(', ')', '>', '-', '=', '+', '|', '!', '~'];

                    if (!controlChars.includes(char)) {
                        contentSpan.textContent += char;
                    } 
                    charIndex++;
                } else {
                    clearInterval(interval);
                    cursorSpan.remove();
                    resolve();
                }
            }, speed);
        });
    };

    // --- Event Listeners ---
    chatIcon.onclick = () => {
        const isHidden = window.getComputedStyle(chatBox).display === "none";
        chatBox.style.display = isHidden ? "flex" : "none";
    };

    chatClose.onclick = () => {
        chatBox.style.display = "none";
    };

    const handleSendMessage = async (customMessage = null) => {
        const messageText = customMessage || chatInput.value.trim();
        if (!messageText) return;

        // --- Remove welcome page once user sends first message ---
        if (welcomePage && welcomePage.parentNode) {
            welcomePage.remove();
        }

        chatInput.disabled = true;
        sendBtn.disabled = true;

        addMessage("You", messageText, "user-msg");
        chatInput.value = "";

        const typingMsgDiv = document.createElement('div');
        typingMsgDiv.className = 'ai-msg';
        typingMsgDiv.innerHTML = `<b>Nikhil:</b> <span class="typing-dots"><span></span><span></span><span></span></span>`;
        chatMessages.appendChild(typingMsgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;

try {
    const response = await fetch("https://smart-heritage-bihar-jharkhand-2.onrender.com/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            promptKey: "jharkhand",
            customMessage: messageText
        }),
    });

            if (!response.ok) {
                const errorBody = await response.json().catch(() => ({ error: 'Unknown server error' }));
                const errorMessage = errorBody.detail || errorBody.error || `HTTP error! Status: ${response.status}`;
                throw new Error(errorMessage);
            }

            const data = await response.json();
            const rawResponseText = data.reply;
            
            await typeMessage(typingMsgDiv, rawResponseText);
            
            let finalHtmlContent = rawResponseText;
            if (isMarkedAvailable && rawResponseText) {
                finalHtmlContent = marked.parse(rawResponseText);
            }

            typingMsgDiv.innerHTML = `<b>Nikhil:</b> ${finalHtmlContent}`; 
            
        } catch (err) {
            typingMsgDiv.className = 'error-msg';
            typingMsgDiv.textContent = `Error: ${err.message || 'Could not connect to the server.'}`;
            console.error("Fetch error:", err);
        } finally {
            chatInput.disabled = false;
            sendBtn.disabled = false;
            chatInput.focus();
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    };

    sendBtn.onclick = () => handleSendMessage();

    chatInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (!chatInput.disabled) {
                handleSendMessage();
            }
        }
    });

    // --- Make FAQs clickable ---
    welcomePage.querySelectorAll(".faq-item").forEach(faq => {
        faq.style.cursor = "pointer";
        faq.onclick = () => {
            handleSendMessage(faq.textContent.trim());
        };
    });
});

//Community tab logic vvv

const link = document.getElementById("community-link");
const box = document.getElementById("community-box");
let timeout;

function showBox() {
  clearTimeout(timeout); // cancel any hide timer
  box.classList.add("show");
}

function hideBox() {
  timeout = setTimeout(() => {
    box.classList.remove("show");
  }, 200); // 2.5 seconds delay
}

link.addEventListener("mouseenter", showBox);
link.addEventListener("mouseleave", hideBox);

box.addEventListener("mouseenter", showBox);
box.addEventListener("mouseleave", hideBox);