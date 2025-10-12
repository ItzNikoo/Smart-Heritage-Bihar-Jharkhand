// const tabs = document.querySelectorAll(".tab");
// const panels = document.querySelectorAll(".tab-panel");

// tabs.forEach(tab => {
//   tab.addEventListener("click", () => {
//     tabs.forEach(t => t.classList.remove("active"));
//     panels.forEach(p => p.classList.remove("active"));

//     tab.classList.add("active");
//     const target = tab.getAttribute("data-tab");
//     document.getElementById(target).classList.add("active");
//   });
// });


document.addEventListener("DOMContentLoaded", () => {
  const mainImage = document.getElementById('mainImage');
  const thumbnails = document.querySelectorAll('.thumbnails img');

  thumbnails.forEach(thumb => {
    thumb.addEventListener('click', () => {
      const temp = mainImage.src;
      mainImage.src = thumb.src;
      thumb.src = temp;
    });
  });
});

let lastState = null; // store last search/filter

// --- Search function ---
function searchResults() {
    const query = searchBox.value.toLowerCase().trim();
    let found = false;

    if (query === "") {
        topPlaces.style.display = "block";
        resultsContainer.style.display = "none";
        noResults.style.display = "none";
        return;
    }

    // Save state
    lastState = { type: "search", query: query };

    topPlaces.style.display = "none";
    resultsContainer.style.display = "grid";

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

document.getElementById("backBtn").addEventListener("click", function () {
    const params = new URLSearchParams(window.location.search);
    const query = params.get("query");

    if (query) {
        // go back to explore page with same search
        window.location.href = `index.html?query=${encodeURIComponent(query)}`;
    } else {
        // fallback: just go explore page
        window.location.href = "index.html";
    }
});


const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".tab-panel");
const sidebar = document.querySelector(".sidebar");
const page = document.querySelector(".page");

tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    // reset
    tabs.forEach(t => t.classList.remove("active"));
    panels.forEach(p => p.classList.remove("active"));

    // activate
    tab.classList.add("active");
    const target = document.getElementById(tab.dataset.tab);
    if (target) {
      target.classList.add("active");
    }

    // sidebar toggle
    if (tab.dataset.tab === "planning" || tab.dataset.tab === "hotel") {
      sidebar.classList.add("hidden");
      page.classList.add("full-width");
    } else {
      sidebar.classList.remove("hidden");
      page.classList.remove("full-width");
    }


  });
});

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