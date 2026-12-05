const cameraInput = document.getElementById("camera-input");
const galleryInput = document.getElementById("gallery-input");
const preview = document.getElementById("preview");
const checkBtn = document.getElementById("check-btn");

let selectedFile = null;

function handlePhoto(event) {
  const file = event.target.files[0];
  if (!file) return; // the user cancelled, so do nothing

  selectedFile = file;
  preview.src = URL.createObjectURL(file);
  preview.hidden = false;
  checkBtn.disabled = false;
}

cameraInput.addEventListener("change", handlePhoto);
galleryInput.addEventListener("change", handlePhoto);

const resultBox = document.getElementById("result");

function shrinkPhoto(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const maxSize = 1024;
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      resolve(dataUrl.split(",")[1]);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

checkBtn.addEventListener("click", async () => {
  checkBtn.disabled = true;
  checkBtn.textContent = "Sri is checking...";
  resultBox.hidden = true;

  try {
    const image = await shrinkPhoto(selectedFile);
    const response = await fetch("/api/diagnose", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: image, mimeType: "image/jpeg" }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    showResult(data);
  } catch (error) {
    resultBox.innerHTML = `<p class="error">${error.message}</p>`;
    resultBox.hidden = false;
  } finally {
    checkBtn.disabled = false;
    checkBtn.textContent = "Check leaf";
  }
});

function showResult(data) {
  if (!data.isLeaf) {
    resultBox.innerHTML = "<p>This doesn't look like a plant leaf. Please take a clear photo of one leaf.</p>";
  } else {
    resultBox.innerHTML = `
      <h3>${data.problem}</h3>
      <p><strong>Plant:</strong> ${data.plant}</p>
      <p><strong>How sure:</strong> ${data.confidence}</p>
      <h4>What Sri sees</h4>
      <ul>${data.symptoms.map((s) => `<li>${s}</li>`).join("")}</ul>
      <h4>What to do</h4>
      <ol>${data.whatToDo.map((s) => `<li>${s}</li>`).join("")}</ol>
      <p><strong>See an expert if:</strong> ${data.seeExpert}</p>
    `;
  }
  resultBox.hidden = false;
  resultBox.scrollIntoView({ behavior: "smooth" });
}
const themeToggle = document.getElementById("theme-toggle");

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.textContent = theme === "dark" ? "Light" : "Dark";
  localStorage.setItem("theme", theme);
}

const savedTheme = localStorage.getItem("theme");
const phoneLikesDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
setTheme(savedTheme || (phoneLikesDark ? "dark" : "light"));

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.dataset.theme;
  setTheme(current === "dark" ? "light" : "dark");
});