const themeToggle = document.querySelector(".theme-toggle");
const promptInput = document.querySelector(".prompt-input");
const promptForm = document.querySelector(".prompt-form");
const promptBtn = document.querySelector(".prompt-btn");
const modelSelect = document.getElementById("model-selector");
const countSelect = document.getElementById("count-selector");
const ratioSelect = document.getElementById("ratio-selector");
const gridGallery = document.querySelector(".gallery-grid");

// ===== Example Prompts =====
const examplePrompts = [
  "Ultra realistic sunset over snowy mountains, glowing sky, cinematic lighting",
  "Beautiful waterfall in a jungle with mist and rainbow, high detail, 8k",
  "Cyberpunk city at night, neon lights, flying cars, Blade Runner vibes, ultra-detailed",
  "Astronaut exploring an alien planet with glowing plants and two moons in the sky",
];

// ===== Your Hugging Face API Key =====
const API_KEY = "hf_YOUR_HUGGING_FACE_API_KEY"; // Replace with your HF API key

// ===== Theme Toggle =====
(() => {
  const savedTheme = localStorage.getItem("theme");
  const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = savedTheme === "dark" || (!savedTheme && systemPrefersDark);
  document.body.classList.toggle("dark-theme", isDark);
  themeToggle.querySelector("i").className = isDark ? "fa-solid fa-sun" : "fa-solid fa-moon";
})();

const toggleTheme = () => {
  const isDark = document.body.classList.toggle("dark-theme");
  localStorage.setItem("theme", isDark ? "dark" : "light");
  themeToggle.querySelector("i").className = isDark ? "fa-solid fa-sun" : "fa-solid fa-moon";
};

// ===== Create Image Cards =====
const createImageCards = (count) => {
  gridGallery.innerHTML = "";
  for (let i = 0; i < count; i++) {
    const card = document.createElement("div");
    card.className = "img-card loading";
    card.id = `img-card-${i}`;
    card.innerHTML = "<p>Generating...</p>";
    gridGallery.appendChild(card);
  }
};

// ===== Generate Images =====
const generateImages = async (modelId, promptText, count) => {
  createImageCards(count);

  for (let i = 0; i < count; i++) {
    const card = document.getElementById(`img-card-${i}`);
    try {
      const res = await fetch(`https://api-inference.huggingface.co/models/${modelId}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ inputs: promptText }),
      });

      if (!res.ok) throw new Error("Failed to generate image");

      const blob = await res.blob();
      const imgUrl = URL.createObjectURL(blob);

      card.classList.remove("loading");
      card.innerHTML = `
        <img src="${imgUrl}" />
        <p class="img-prompt">${promptText}</p>
      `;
    } catch (err) {
      console.error("Error:", err.message);
      card.innerHTML = `<p style="color:red;">Error generating image</p>`;
    }
  }
};

// ===== Form Submit =====
promptForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const modelId = modelSelect.value;
  const promptText = promptInput.value.trim();
  const count = parseInt(countSelect.value) || 1;

  if (!modelId) return alert("Please select a model!");
  if (!promptText) return alert("Please enter a prompt!");
  generateImages(modelId, promptText, count);
});

// ===== Random Prompt =====
promptBtn.addEventListener("click", () => {
  const randomPrompt = examplePrompts[Math.floor(Math.random() * examplePrompts.length)];
  promptInput.value = randomPrompt;
  promptInput.focus();

  const modelId = modelSelect.value;
  const count = parseInt(countSelect.value) || 1;
  if (!modelId) return alert("Select a model!");
  generateImages(modelId, randomPrompt, count);
});

themeToggle.addEventListener("click", toggleTheme);
